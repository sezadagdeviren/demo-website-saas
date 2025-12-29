import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { disconnectFromMongoDB } from './mongodb/connection';
import { seedUsers } from './seeds/users';
import { seedTemplates } from './seeds/templates';
import { seedThemes } from './seeds/themes';
import { seedPlans } from './seeds/plans';
import { seedSites } from './seeds/sites';
import { seedGlobalSettings } from './seeds/settings';
import { seedMongoDBData } from './seeds/mongodb-data';

// Load environment variables from the root of the monorepo
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const prisma = new PrismaClient();

async function seedPostgres() {
  console.log('Seeding PostgreSQL database...');

  // 1. Seed Users
  const { user } = await seedUsers(prisma);

  // 2. Seed Templates
  const templates = await seedTemplates(prisma);
  const templateIds = {
    portfolioTemplate: templates.portfolioTemplate.id,
    blogTemplate: templates.blogTemplate.id,
  };

  // 3. Seed Themes
  const themes = await seedThemes(prisma);
  const themeIds = {
    lightTheme: themes.lightTheme.id,
    darkTheme: themes.darkTheme.id,
  };

  // 4. Seed Plans
  const plans = await seedPlans(prisma);

  // 5. Update user with subscription and settings
  await prisma.user.update({
    where: { id: user.id },
    data: {
      subscriptions: {
        create: {
          planId: plans.proPlan.id,
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      tenantSettings: {
        upsert: {
          create: { status: 'ACTIVE', onboardingCompleted: true },
          update: { status: 'ACTIVE', onboardingCompleted: true }
        },
      },
    },
  });

  // 6. Handle Usage Quotas and Feature Flags
  await prisma.usageQuota.deleteMany({ where: { userId: user.id } });
  await prisma.usageQuota.createMany({
    data: [
      { userId: user.id, quotaType: 'API_CALLS', limit: 10000, used: 0 },
      { userId: user.id, quotaType: 'STORAGE', limit: 5 * 1024 * 1024 * 1024, used: 0 },
      { userId: user.id, quotaType: 'BANDWIDTH', limit: 50 * 1024 * 1024 * 1024, used: 0 },
    ],
  });

  await prisma.featureFlag.deleteMany({ where: { userId: user.id } });
  await prisma.featureFlag.createMany({
    data: [
      { userId: user.id, name: 'custom_domain', isEnabled: true },
      { userId: user.id, name: 'analytics', isEnabled: true },
      { userId: user.id, name: 'ai_content', isEnabled: false },
    ],
  });

  console.log(`Updated demo user with plan and settings: ${user.email}`);

  // 7. Seed Sites
  await seedSites(prisma, user.id, templateIds, themeIds);

  // 8. Seed Global Settings
  await seedGlobalSettings(prisma);
}

async function main() {
  try {
    await seedPostgres();
    await seedMongoDBData();

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await disconnectFromMongoDB();
  }
}

main();
