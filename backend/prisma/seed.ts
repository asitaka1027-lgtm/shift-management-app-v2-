import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // パスワードハッシュ化
  const adminPassword = await bcrypt.hash('admin123', 10);
  const staffPassword = await bcrypt.hash('staff123', 10);

  // 1. 管理者ユーザー作成
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: '店長 太郎',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', adminUser.email);

  // 2. スタッフユーザー作成（3名）
  const staff1User = await prisma.user.upsert({
    where: { email: 'staff1@example.com' },
    update: {},
    create: {
      name: '田中 花子',
      email: 'staff1@example.com',
      passwordHash: staffPassword,
      role: 'STAFF',
      staffProfile: {
        create: {
          employmentType: 'HOUSEWIFE',
          hourlyWage: 1200,
          annualIncomeLimit: 1030000,
          isActive: true,
          preferredWeeklyHours: 20,
        },
      },
    },
    include: { staffProfile: true },
  });
  console.log('✅ Staff 1 created:', staff1User.email);

  const staff2User = await prisma.user.upsert({
    where: { email: 'staff2@example.com' },
    update: {},
    create: {
      name: '佐藤 一郎',
      email: 'staff2@example.com',
      passwordHash: staffPassword,
      role: 'STAFF',
      staffProfile: {
        create: {
          employmentType: 'STUDENT',
          hourlyWage: 1100,
          annualIncomeLimit: 1030000,
          isActive: true,
          preferredWeeklyHours: 15,
        },
      },
    },
    include: { staffProfile: true },
  });
  console.log('✅ Staff 2 created:', staff2User.email);

  const staff3User = await prisma.user.upsert({
    where: { email: 'staff3@example.com' },
    update: {},
    create: {
      name: '山田 美咲',
      email: 'staff3@example.com',
      passwordHash: staffPassword,
      role: 'STAFF',
      staffProfile: {
        create: {
          employmentType: 'OTHER',
          hourlyWage: 1300,
          annualIncomeLimit: 1500000,
          isActive: true,
          preferredWeeklyHours: 30,
        },
      },
    },
    include: { staffProfile: true },
  });
  console.log('✅ Staff 3 created:', staff3User.email);

  // 3. サンプルシフトデータ作成
  const today = new Date();
  const staff1Profile = await prisma.staffProfile.findUnique({
    where: { userId: staff1User.id },
  });
  const staff2Profile = await prisma.staffProfile.findUnique({
    where: { userId: staff2User.id },
  });

  if (staff1Profile && staff2Profile) {
    // 今週のシフト
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - today.getDay() + i);

      // 田中さんのシフト（火・木・土）
      if (i === 2 || i === 4 || i === 6) {
        await prisma.shift.create({
          data: {
            staffId: staff1Profile.id,
            workDate: date,
            startTime: '09:00',
            endTime: '14:00',
            position: 'レジ',
            isFixed: true,
            updatedBy: adminUser.id,
          },
        });
      }

      // 佐藤さんのシフト（月・水・金）
      if (i === 1 || i === 3 || i === 5) {
        await prisma.shift.create({
          data: {
            staffId: staff2Profile.id,
            workDate: date,
            startTime: '16:00',
            endTime: '20:00',
            position: '品出し',
            isFixed: true,
            updatedBy: adminUser.id,
          },
        });
      }
    }
    console.log('✅ Sample shifts created');
  }

  // 4. 必要人数設定のサンプル
  const timeSlots = [
    { weekday: 1, timeSlot: '09:00-12:00', requiredCount: 2 },
    { weekday: 1, timeSlot: '12:00-17:00', requiredCount: 3 },
    { weekday: 1, timeSlot: '17:00-20:00', requiredCount: 2 },
    { weekday: 6, timeSlot: '09:00-12:00', requiredCount: 3 },
    { weekday: 6, timeSlot: '12:00-17:00', requiredCount: 4 },
    { weekday: 6, timeSlot: '17:00-20:00', requiredCount: 3 },
  ];

  for (const slot of timeSlots) {
    await prisma.requiredStaffSetting.upsert({
      where: {
        weekday_timeSlot: {
          weekday: slot.weekday,
          timeSlot: slot.timeSlot,
        },
      },
      update: {},
      create: slot,
    });
  }
  console.log('✅ Required staff settings created');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
