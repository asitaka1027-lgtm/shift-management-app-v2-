import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import staffRoutes from './routes/staff';
import shiftsRoutes from './routes/shifts';
import requiredStaffRoutes from './routes/required-staff';
import incomeRoutes from './routes/income';
import { authenticateToken, requireAdmin, requireStaff, AuthRequest } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'Shift Management API is running',
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Staff routes
app.use('/api/staff', staffRoutes);

// Shifts routes
app.use('/api/shifts', shiftsRoutes);

// Required staff routes
app.use('/api/required-staff', requiredStaffRoutes);

// Income routes
app.use('/api/income', incomeRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// CRUD API: 全ユーザー取得（動作確認用）
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        staffProfile: {
          select: {
            id: true,
            employmentType: true,
            hourlyWage: true,
            annualIncomeLimit: true,
            isActive: true,
          },
        },
      },
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// 管理者用エンドポイント例
app.get('/api/admin/dashboard', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({
    message: '管理者ダッシュボードへようこそ',
    user: req.user,
  });
});

// スタッフ用エンドポイント例
app.get('/api/staff-page/my-page', authenticateToken, requireStaff, (req: AuthRequest, res: Response) => {
  res.json({
    message: 'スタッフマイページへようこそ',
    user: req.user,
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔐 Login: POST http://localhost:${PORT}/api/auth/login`);
  console.log(`👤 Me: GET http://localhost:${PORT}/api/auth/me`);
  console.log(`👥 Staff: http://localhost:${PORT}/api/staff`);
  console.log(`📅 Shifts: http://localhost:${PORT}/api/shifts`);
  console.log(`📊 Required Staff: http://localhost:${PORT}/api/required-staff`);
  console.log(`💰 Income: http://localhost:${PORT}/api/income`);
});
