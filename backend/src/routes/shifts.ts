import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// すべてのルートに認証が必要
router.use(authenticateToken);

// シフト一覧取得（期間・スタッフでフィルタ可能）
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, staffId } = req.query;

    // スタッフの場合は自分のシフトのみ取得
    let targetStaffId = staffId as string | undefined;
    
    if (req.user?.role === 'STAFF') {
      // スタッフ自身のstaffProfileIdを取得
      const staffProfile = await prisma.staffProfile.findUnique({
        where: { userId: req.user.id },
      });
      
      if (!staffProfile) {
        return res.status(404).json({ error: 'スタッフプロフィールが見つかりません' });
      }
      
      // 強制的に自分のスタッフIDでフィルタ
      targetStaffId = staffProfile.id;
    }

    const where: any = {};

    // 期間フィルタ
    if (startDate || endDate) {
      where.workDate = {};
      if (startDate) {
        where.workDate.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.workDate.lte = new Date(endDate as string);
      }
    }

    // スタッフフィルタ
    if (targetStaffId) {
      where.staffId = targetStaffId;
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: {
        staff: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        updater: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [
        { workDate: 'asc' },
        { startTime: 'asc' },
      ],
    });

    res.json(shifts);
  } catch (error) {
    console.error('Error fetching shifts:', error);
    res.status(500).json({ error: 'シフトの取得に失敗しました' });
  }
});

// シフト詳細取得
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const shift = await prisma.shift.findUnique({
      where: { id },
      include: {
        staff: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        updater: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!shift) {
      return res.status(404).json({ error: 'シフトが見つかりません' });
    }

    // スタッフの場合は自分のシフトのみアクセス可能
    if (req.user?.role === 'STAFF') {
      const staffProfile = await prisma.staffProfile.findUnique({
        where: { userId: req.user.id },
      });
      
      if (!staffProfile || shift.staffId !== staffProfile.id) {
        return res.status(403).json({ error: 'アクセス権限がありません' });
      }
    }

    res.json(shift);
  } catch (error) {
    console.error('Error fetching shift detail:', error);
    res.status(500).json({ error: 'シフト詳細の取得に失敗しました' });
  }
});

// シフト作成（管理者のみ）
router.post('/', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { staffId, workDate, startTime, endTime, position, isFixed } = req.body;

    // バリデーション
    if (!staffId || !workDate || !startTime || !endTime) {
      return res.status(400).json({ 
        error: 'スタッフID、勤務日、開始時刻、終了時刻は必須です' 
      });
    }

    // 時刻形式チェック（HH:MM）
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({ 
        error: '時刻は HH:MM 形式で入力してください（例: 09:00）' 
      });
    }

    // スタッフ存在チェック
    const staff = await prisma.staffProfile.findUnique({
      where: { id: staffId },
    });

    if (!staff) {
      return res.status(404).json({ error: 'スタッフが見つかりません' });
    }

    // シフト作成
    const shift = await prisma.shift.create({
      data: {
        staffId,
        workDate: new Date(workDate),
        startTime,
        endTime,
        position: position || null,
        isFixed: isFixed ?? false,
        updatedBy: req.user!.id,
      },
      include: {
        staff: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        updater: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json(shift);
  } catch (error) {
    console.error('Error creating shift:', error);
    res.status(500).json({ error: 'シフトの作成に失敗しました' });
  }
});

// シフト更新（管理者のみ）
router.put('/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { staffId, workDate, startTime, endTime, position, isFixed } = req.body;

    // シフト存在チェック
    const existingShift = await prisma.shift.findUnique({
      where: { id },
    });

    if (!existingShift) {
      return res.status(404).json({ error: 'シフトが見つかりません' });
    }

    // 時刻形式チェック
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (startTime && !timeRegex.test(startTime)) {
      return res.status(400).json({ 
        error: '開始時刻は HH:MM 形式で入力してください' 
      });
    }
    if (endTime && !timeRegex.test(endTime)) {
      return res.status(400).json({ 
        error: '終了時刻は HH:MM 形式で入力してください' 
      });
    }

    // スタッフIDが変更される場合、存在チェック
    if (staffId && staffId !== existingShift.staffId) {
      const staff = await prisma.staffProfile.findUnique({
        where: { id: staffId },
      });
      if (!staff) {
        return res.status(404).json({ error: 'スタッフが見つかりません' });
      }
    }

    // シフト更新
    const updatedShift = await prisma.shift.update({
      where: { id },
      data: {
        ...(staffId && { staffId }),
        ...(workDate && { workDate: new Date(workDate) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(position !== undefined && { position }),
        ...(isFixed !== undefined && { isFixed }),
        updatedBy: req.user!.id,
      },
      include: {
        staff: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        updater: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.json(updatedShift);
  } catch (error) {
    console.error('Error updating shift:', error);
    res.status(500).json({ error: 'シフトの更新に失敗しました' });
  }
});

// シフト削除（管理者のみ）
router.delete('/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const shift = await prisma.shift.findUnique({
      where: { id },
    });

    if (!shift) {
      return res.status(404).json({ error: 'シフトが見つかりません' });
    }

    await prisma.shift.delete({
      where: { id },
    });

    res.json({ message: 'シフトを削除しました', shiftId: id });
  } catch (error) {
    console.error('Error deleting shift:', error);
    res.status(500).json({ error: 'シフトの削除に失敗しました' });
  }
});

export default router;
