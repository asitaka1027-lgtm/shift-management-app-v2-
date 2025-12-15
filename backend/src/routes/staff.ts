import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// すべてのルートに認証と管理者権限が必要
router.use(authenticateToken, requireAdmin);

// スタッフ一覧取得
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const staffList = await prisma.staffProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(staffList);
  } catch (error) {
    console.error('Error fetching staff list:', error);
    res.status(500).json({ error: 'スタッフ一覧の取得に失敗しました' });
  }
});

// スタッフ詳細取得
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const staff = await prisma.staffProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!staff) {
      return res.status(404).json({ error: 'スタッフが見つかりません' });
    }

    res.json(staff);
  } catch (error) {
    console.error('Error fetching staff detail:', error);
    res.status(500).json({ error: 'スタッフ詳細の取得に失敗しました' });
  }
});

// スタッフ情報更新
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      employmentType,
      hourlyWage,
      annualIncomeLimit,
      isActive,
      preferredWeeklyHours,
    } = req.body;

    // バリデーション
    if (hourlyWage !== undefined && (hourlyWage < 0 || !Number.isInteger(hourlyWage))) {
      return res.status(400).json({ error: '時給は0以上の整数で入力してください' });
    }

    if (annualIncomeLimit !== undefined && (annualIncomeLimit < 0 || !Number.isInteger(annualIncomeLimit))) {
      return res.status(400).json({ error: '年収上限は0以上の整数で入力してください' });
    }

    if (preferredWeeklyHours !== undefined && preferredWeeklyHours < 0) {
      return res.status(400).json({ error: '希望週勤務時間は0以上で入力してください' });
    }

    if (employmentType && !['HOUSEWIFE', 'STUDENT', 'OTHER'].includes(employmentType)) {
      return res.status(400).json({ error: '雇用区分が不正です' });
    }

    // スタッフプロフィール存在チェック
    const existingStaff = await prisma.staffProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!existingStaff) {
      return res.status(404).json({ error: 'スタッフが見つかりません' });
    }

    // トランザクションで更新
    const updatedStaff = await prisma.$transaction(async (tx) => {
      // ユーザー情報更新
      if (name || email) {
        await tx.user.update({
          where: { id: existingStaff.userId },
          data: {
            ...(name && { name }),
            ...(email && { email }),
          },
        });
      }

      // スタッフプロフィール更新
      return await tx.staffProfile.update({
        where: { id },
        data: {
          ...(employmentType && { employmentType }),
          ...(hourlyWage !== undefined && { hourlyWage }),
          ...(annualIncomeLimit !== undefined && { annualIncomeLimit }),
          ...(isActive !== undefined && { isActive }),
          ...(preferredWeeklyHours !== undefined && { preferredWeeklyHours }),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              createdAt: true,
            },
          },
        },
      });
    });

    res.json(updatedStaff);
  } catch (error) {
    console.error('Error updating staff:', error);
    if ((error as any).code === 'P2002') {
      return res.status(400).json({ error: 'このメールアドレスは既に使用されています' });
    }
    res.status(500).json({ error: 'スタッフ情報の更新に失敗しました' });
  }
});

// スタッフ削除（論理削除: isActive = false）
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const staff = await prisma.staffProfile.findUnique({
      where: { id },
    });

    if (!staff) {
      return res.status(404).json({ error: 'スタッフが見つかりません' });
    }

    // 論理削除
    const updatedStaff = await prisma.staffProfile.update({
      where: { id },
      data: { isActive: false },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    res.json({ message: 'スタッフを退職状態にしました', staff: updatedStaff });
  } catch (error) {
    console.error('Error deleting staff:', error);
    res.status(500).json({ error: 'スタッフの削除に失敗しました' });
  }
});

export default router;
