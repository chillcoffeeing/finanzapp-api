import { PrismaClient, Prisma } from '@prisma/client';
import argon2 from 'argon2';
import { subDays } from 'date-fns';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'General', slug: 'general' },
  { name: 'Dining Out', slug: 'dining-out' },
  { name: 'Groceries', slug: 'groceries' },
  { name: 'Entertainment', slug: 'entertainment' },
  { name: 'Transportation', slug: 'transportation' },
  { name: 'Lifestyle', slug: 'lifestyle' },
  { name: 'Personal Care', slug: 'personal-care' },
  { name: 'Education', slug: 'education' },
  { name: 'Bills', slug: 'bills' },
  { name: 'Shopping', slug: 'shopping' },
  { name: 'Income', slug: 'income' },
];

async function main() {
  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  const passwordHash = await argon2.hash('demo1234');
  const user = await prisma.user.upsert({
    where: { email: 'demo@finance.app' },
    update: {},
    create: {
      email: 'demo@finance.app',
      name: 'Demo User',
      passwordHash,
    },
  });

  const cats = await prisma.category.findMany();
  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c]));

  // Clean existing demo data
  await prisma.transaction.deleteMany({ where: { userId: user.id } });
  await prisma.budget.deleteMany({ where: { userId: user.id } });
  await prisma.pot.deleteMany({ where: { userId: user.id } });
  await prisma.recurringBill.deleteMany({ where: { userId: user.id } });

  const today = new Date();
  const D = (s: string) => new Prisma.Decimal(s);

  await prisma.transaction.createMany({
    data: [
      { userId: user.id, categoryId: bySlug['income']!.id, amount: D('3200.00'), description: 'Monthly salary', counterparty: 'Acme Corp', date: subDays(today, 2) },
      { userId: user.id, categoryId: bySlug['groceries']!.id, amount: D('-85.40'), description: 'Weekly groceries', counterparty: 'FreshMart', date: subDays(today, 3) },
      { userId: user.id, categoryId: bySlug['dining-out']!.id, amount: D('-24.90'), description: 'Lunch', counterparty: 'Sushi Place', date: subDays(today, 4) },
      { userId: user.id, categoryId: bySlug['entertainment']!.id, amount: D('-15.99'), description: 'Streaming', counterparty: 'Streamify', date: subDays(today, 5), isRecurring: true },
      { userId: user.id, categoryId: bySlug['transportation']!.id, amount: D('-42.00'), description: 'Gas', counterparty: 'Shell', date: subDays(today, 6) },
      { userId: user.id, categoryId: bySlug['bills']!.id, amount: D('-120.00'), description: 'Electricity', counterparty: 'PowerCo', date: subDays(today, 8), isRecurring: true },
      { userId: user.id, categoryId: bySlug['shopping']!.id, amount: D('-199.00'), description: 'Sneakers', counterparty: 'ShoeHub', date: subDays(today, 10) },
      { userId: user.id, categoryId: bySlug['personal-care']!.id, amount: D('-35.00'), description: 'Haircut', counterparty: 'BarberX', date: subDays(today, 12) },
    ],
  });

  await prisma.budget.createMany({
    data: [
      { userId: user.id, categoryId: bySlug['dining-out']!.id, maximum: D('200'), themeColor: '#7C3AED' },
      { userId: user.id, categoryId: bySlug['groceries']!.id, maximum: D('400'), themeColor: '#10B981' },
      { userId: user.id, categoryId: bySlug['entertainment']!.id, maximum: D('80'), themeColor: '#F59E0B' },
      { userId: user.id, categoryId: bySlug['transportation']!.id, maximum: D('150'), themeColor: '#3B82F6' },
    ],
  });

  await prisma.pot.createMany({
    data: [
      { userId: user.id, name: 'Emergency Fund', target: D('2000'), total: D('850'), themeColor: '#10B981' },
      { userId: user.id, name: 'Travel', target: D('1500'), total: D('420'), themeColor: '#3B82F6' },
      { userId: user.id, name: 'New Laptop', target: D('1800'), total: D('1200'), themeColor: '#F59E0B' },
    ],
  });

  await prisma.recurringBill.createMany({
    data: [
      { userId: user.id, categoryId: bySlug['entertainment']!.id, counterparty: 'Streamify', amount: D('15.99'), dayOfMonth: 5 },
      { userId: user.id, categoryId: bySlug['bills']!.id, counterparty: 'PowerCo', amount: D('120.00'), dayOfMonth: 12 },
      { userId: user.id, categoryId: bySlug['bills']!.id, counterparty: 'WaterWorks', amount: D('35.00'), dayOfMonth: 20 },
      { userId: user.id, categoryId: bySlug['bills']!.id, counterparty: 'NetPro', amount: D('45.00'), dayOfMonth: 25 },
    ],
  });

  console.log(`Seed complete. Demo login: demo@finance.app / demo1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
