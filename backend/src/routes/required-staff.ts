import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// すべてのルートに認証が必要
router.use(authenticateToken);

// 必要人数設定一覧取得
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const settings = await prisma.requiredStaffSetting.findMany({
      orderBy: [
        { weekday: 'asc' },
        { timeSlot: 'asc' },
      ],
    });

    res.json(settings);
  } catch (error) {
    console.error('Error fetching required staff settings:', error);
    res.status(500).json({ error: '必要人数設定の取得に失敗しました' });
  }
});

// 必要人数設定作成または更新（管理者のみ）
router.post('/', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { weekday, timeSlot, requiredCount } = req.body;

    // バリデーション
    if (weekday === undefined || !timeSlot || requiredCount === undefined) {
      return res.status(400).json({ 
        error: '曜日、時間帯、必要人数は必須です' 
      });
    }

    if (weekday < 0 || weekday > 6) {
      return res.status(400).json({ error: '曜日は0〜6で指定してください' });
    }

    if (requiredCount < 0) {
      return res.status(400).json({ error: '必要人数は0以上で指定してください' });
    }

    // Upsert（存在すれば更新、なければ作成）
    const setting = await prisma.requiredStaffSetting.upsert({
      where: {
        weekday_timeSlot: {
          weekday,
          timeSlot,
        },
      },
      update: {
        requiredCount,
      },
      create: {
        weekday,
        timeSlot,
        requiredCount,
      },
    });

    res.json(setting);
  } catch (error) {
    console.error('Error creating/updating required staff setting:', error);
    res.status(500).json({ error: '必要人数設定の保存に失敗しました' });
  }
});

// 必要人数設定削除（管理者のみ）
router.delete('/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const setting = await prisma.requiredStaffSetting.findUnique({
      where: { id },
    });

    if (!setting) {
      return res.status(404).json({ error: '必要人数設定が見つかりません' });
    }

    await prisma.requiredStaffSetting.delete({
      where: { id },
    });

    res.json({ message: '必要人数設定を削除しました', settingId: id });
  } catch (error) {
    console.error('Error deleting required staff setting:', error);
    res.status(500).json({ error: '必要人数設定の削除に失敗しました' });
  }
});

export default router;
