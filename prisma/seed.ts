import { PrismaClient, Locale, Currency, UserRole, UserStatus } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  await seedSubscriptionPlans();
  await seedSuperAdmin();
  await seedFeatureFlags();

  console.log('✅ Seeding completed!');
}

async function seedSubscriptionPlans() {
  const plans = [
    {
      id: 'FREE',
      name: 'Free',
      description: 'Boshlang\'ich foydalanish uchun',
      priceUzs: 0,
      priceRub: 0,
      priceUsd: 0,
      priceEur: 0,
      aiMessagesPerDay: 10,
      aiMessagesPerMonth: 100,
      storageGb: 1,
      teamMembers: 1,
      sortOrder: 0,
      featuresJson: [
        { key: 'ai_chat', label: 'AI Chat (10/kun)', included: true },
        { key: 'basic_profile', label: 'Asosiy profil', included: true },
        { key: 'referral', label: 'Referral tizimi', included: true },
        { key: 'priority_support', label: 'Ustuvor qo\'llab-quvvatlash', included: false },
        { key: 'analytics', label: 'Kengaytirilgan analitika', included: false },
      ],
    },
    {
      id: 'BASIC',
      name: 'Basic',
      description: 'Individual foydalanish uchun',
      priceUzs: 49000,
      priceRub: 199,
      priceUsd: 4.99,
      priceEur: 4.49,
      aiMessagesPerDay: 50,
      aiMessagesPerMonth: 1000,
      storageGb: 5,
      teamMembers: 1,
      sortOrder: 1,
      featuresJson: [
        { key: 'ai_chat', label: 'AI Chat (50/kun)', included: true },
        { key: 'basic_profile', label: 'Kengaytirilgan profil', included: true },
        { key: 'referral', label: 'Referral tizimi', included: true },
        { key: 'priority_support', label: 'Ustuvor qo\'llab-quvvatlash', included: true },
        { key: 'analytics', label: 'Kengaytirilgan analitika', included: false },
      ],
    },
    {
      id: 'PRO',
      name: 'Pro',
      description: 'Professional foydalanish uchun',
      priceUzs: 149000,
      priceRub: 599,
      priceUsd: 14.99,
      priceEur: 13.99,
      aiMessagesPerDay: 200,
      aiMessagesPerMonth: 5000,
      storageGb: 20,
      teamMembers: 5,
      sortOrder: 2,
      featuresJson: [
        { key: 'ai_chat', label: 'AI Chat (200/kun)', included: true },
        { key: 'basic_profile', label: 'Kengaytirilgan profil', included: true },
        { key: 'referral', label: 'Referral + mukofotlar', included: true },
        { key: 'priority_support', label: 'Ustuvor qo\'llab-quvvatlash', included: true },
        { key: 'analytics', label: 'Kengaytirilgan analitika', included: true },
      ],
    },
    {
      id: 'ENTERPRISE',
      name: 'Enterprise',
      description: 'Korporativ foydalanish uchun',
      priceUzs: 499000,
      priceRub: 1999,
      priceUsd: 49.99,
      priceEur: 45.99,
      aiMessagesPerDay: -1,
      aiMessagesPerMonth: -1,
      storageGb: 100,
      teamMembers: 50,
      sortOrder: 3,
      featuresJson: [
        { key: 'ai_chat', label: 'Cheksiz AI Chat', included: true },
        { key: 'basic_profile', label: 'Kengaytirilgan profil', included: true },
        { key: 'referral', label: 'Referral + yuqori mukofotlar', included: true },
        { key: 'priority_support', label: '24/7 Ustuvor qo\'llab-quvvatlash', included: true },
        { key: 'analytics', label: 'To\'liq analitika + eksport', included: true },
      ],
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { id: plan.id },
      update: plan,
      create: plan,
    });
    console.log(`  ✓ Plan: ${plan.name}`);
  }
}

async function seedSuperAdmin() {
  const referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();

  const admin = await prisma.user.upsert({
    where: { telegramId: '123456789' },
    update: {},
    create: {
      telegramId: '123456789',
      username: 'nextfly_admin',
      firstName: 'NextFly',
      lastName: 'Admin',
      locale: Locale.uz,
      currency: Currency.UZS,
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      referralCode,
      isPremium: true,
    },
  });

  const now = new Date();
  await prisma.subscription.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      planId: 'ENTERPRISE',
      status: 'ACTIVE',
      currentPeriodStart: now,
      currentPeriodEnd: new Date(now.getFullYear() + 10, now.getMonth(), now.getDate()),
    },
  });

  console.log(`  ✓ Super Admin created: @nextfly_admin`);
}

async function seedFeatureFlags() {
  const flags = [
    { id: 'ai_enabled', name: 'AI Assistant', description: 'AI chat feature on/off', isEnabled: true, allowedRoles: [] },
    { id: 'payments_enabled', name: 'Payments', description: 'Payment system on/off', isEnabled: true, allowedRoles: [] },
    { id: 'referral_enabled', name: 'Referral System', description: 'Referral system on/off', isEnabled: true, allowedRoles: [] },
    { id: 'broadcast_enabled', name: 'Broadcast', description: 'Admin broadcast on/off', isEnabled: true, allowedRoles: ['ADMIN', 'SUPER_ADMIN'] },
    { id: 'maintenance_mode', name: 'Maintenance Mode', description: 'Maintenance mode', isEnabled: false, allowedRoles: [] },
    { id: 'new_ui_enabled', name: 'New UI', description: 'New bot UI A/B test', isEnabled: false, allowedRoles: ['SUPER_ADMIN'] },
  ];

  for (const flag of flags) {
    await prisma.featureFlag.upsert({
      where: { id: flag.id },
      update: flag,
      create: flag,
    });
    console.log(`  ✓ Flag: ${flag.id}`);
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
