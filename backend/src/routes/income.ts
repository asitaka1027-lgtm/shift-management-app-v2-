import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// すべてのルートに認証が必要
router.use(authenticateToken);

// 勤務時間を計算（時間単位）
function calculateWorkHours(startTime: string, endTime: string): number {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  return (endMinutes - startMinutes) / 60;
}

// スタッフの年収情報を取得（管理者のみ）
router.get('/staff/:staffId', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { staffId } = req.params;

    // スタッフ情報取得
    const staff = await prisma.staffProfile.findUnique({
      where: { id: staffId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!staff) {
      return res.status(404).json({ error: 'スタッフが見つかりません' });
    }

    // 当年の範囲を取得
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

    // 当年のシフトを取得
    const shifts = await prisma.shift.findMany({
      where: {
        staffId,
        workDate: {
          gte: yearStart,
          lte: yearEnd,
        },
      },
      orderBy: {
        workDate: 'asc',
      },
    });

    // 今日の日付
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 実績（過去日のシフト）と予定（今日以降のシフト）を分ける
    const pastShifts = shifts.filter(shift => new Date(shift.workDate) < today);
    const futureShifts = shifts.filter(shift => new Date(shift.workDate) >= today);

    // 累計支給額（実績）を計算
    let totalPaidThisYear = 0;
    for (const shift of pastShifts) {
      const hours = calculateWorkHours(shift.startTime, shift.endTime);
      totalPaidThisYear += hours * staff.hourlyWage;
    }

    // 予定支給額を計算
    let expectedFutureIncome = 0;
    for (const shift of futureShifts) {
      const hours = calculateWorkHours(shift.startTime, shift.endTime);
      expectedFutureIncome += hours * staff.hourlyWage;
    }

    // 年収予測
    const expectedAnnualIncome = totalPaidThisYear + expectedFutureIncome;

    // 上限までの残り
    const remaining = staff.annualIncomeLimit - expectedAnnualIncome;

    // ゾーン判定
    const utilizationRate = expectedAnnualIncome / staff.annualIncomeLimit;
    let zone: 'SAFE' | 'WARNING' | 'DANGER';
    if (utilizationRate < 0.8) {
      zone = 'SAFE';
    } else if (utilizationRate < 0.95) {
      zone = 'WARNING';
    } else {
      zone = 'DANGER';
    }

    res.json({
      staffId: staff.id,
      staffName: staff.user.name,
      hourlyWage: staff.hourlyWage,
      annualIncomeLimit: staff.annualIncomeLimit,
      totalPaidThisYear: Math.round(totalPaidThisYear),
      expectedFutureIncome: Math.round(expectedFutureIncome),
      expectedAnnualIncome: Math.round(expectedAnnualIncome),
      remaining: Math.round(remaining),
      utilizationRate: Math.round(utilizationRate * 100) / 100,
      zone,
      pastShiftsCount: pastShifts.length,
      futureShiftsCount: futureShifts.length,
      year: now.getFullYear(),
    });
  } catch (error) {
    console.error('Error fetching income info:', error);
    res.status(500).json({ error: '年収情報の取得に失敗しました' });
  }
});

// 全スタッフの年収情報を一括取得（管理者のみ）
router.get('/all', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // 在籍中のスタッフ一覧を取得
    const staffList = await prisma.staffProfile.findMany({
      where: { isActive: true },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // 各スタッフの年収情報を計算
    const results = [];
    
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const staff of staffList) {
      // 当年のシフトを取得
      const shifts = await prisma.shift.findMany({
        where: {
          staffId: staff.id,
          workDate: {
            gte: yearStart,
            lte: yearEnd,
          },
        },
      });

      // 実績と予定を分ける
      const pastShifts = shifts.filter(shift => new Date(shift.workDate) < today);
      const futureShifts = shifts.filter(shift => new Date(shift.workDate) >= today);

      // 累計支給額を計算
      let totalPaidThisYear = 0;
      for (const shift of pastShifts) {
        const hours = calculateWorkHours(shift.startTime, shift.endTime);
        totalPaidThisYear += hours * staff.hourlyWage;
      }

      // 予定支給額を計算
      let expectedFutureIncome = 0;
      for (const shift of futureShifts) {
        const hours = calculateWorkHours(shift.startTime, shift.endTime);
        expectedFutureIncome += hours * staff.hourlyWage;
      }

      // 年収予測
      const expectedAnnualIncome = totalPaidThisYear + expectedFutureIncome;
      const remaining = staff.annualIncomeLimit - expectedAnnualIncome;
      const utilizationRate = expectedAnnualIncome / staff.annualIncomeLimit;

      // ゾーン判定
      let zone: 'SAFE' | 'WARNING' | 'DANGER';
      if (utilizationRate < 0.8) {
        zone = 'SAFE';
      } else if (utilizationRate < 0.95) {
        zone = 'WARNING';
      } else {
        zone = 'DANGER';
      }

      results.push({
        staffId: staff.id,
        staffName: staff.user.name,
        hourlyWage: staff.hourlyWage,
        annualIncomeLimit: staff.annualIncomeLimit,
        totalPaidThisYear: Math.round(totalPaidThisYear),
        expectedFutureIncome: Math.round(expectedFutureIncome),
        expectedAnnualIncome: Math.round(expectedAnnualIncome),
        remaining: Math.round(remaining),
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        zone,
      });
    }

    res.json(results);
  } catch (error) {
    console.error('Error fetching all income info:', error);
    res.status(500).json({ error: '年収情報の取得に失敗しました' });
  }
});

export default router;
