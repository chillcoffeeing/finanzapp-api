import type { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import { startOfMonth, endOfMonth } from 'date-fns';
import { decimalToString } from '../../../shared/utils/money.js';

export interface OverviewDTO {
  balance: string;
  income: string;
  expenses: string;
  recentTransactions: Array<{
    id: string;
    counterparty: string;
    categoryName: string;
    amount: string;
    date: string;
    avatarUrl: string | null;
  }>;
}

export class GetOverview {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(userId: string): Promise<OverviewDTO> {
    const now = new Date();
    const from = startOfMonth(now);
    const to = endOfMonth(now);

    const [allAgg, incomeAgg, expensesAgg, recent] = await this.prisma.$transaction([
      this.prisma.transaction.aggregate({ where: { userId }, _sum: { amount: true } }),
      this.prisma.transaction.aggregate({
        where: { userId, date: { gte: from, lte: to }, amount: { gt: 0 } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, date: { gte: from, lte: to }, amount: { lt: 0 } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.findMany({
        where: { userId },
        include: { category: true },
        orderBy: { date: 'desc' },
        take: 5,
      }),
    ]);

    const balance = new Decimal(allAgg._sum.amount?.toString() ?? '0');
    const income = new Decimal(incomeAgg._sum.amount?.toString() ?? '0');
    const expenses = new Decimal(expensesAgg._sum.amount?.toString() ?? '0').abs();

    return {
      balance: decimalToString(balance),
      income: decimalToString(income),
      expenses: decimalToString(expenses),
      recentTransactions: recent.map((t) => ({
        id: t.id,
        counterparty: t.counterparty,
        categoryName: t.category.name,
        amount: decimalToString(t.amount),
        date: t.date.toISOString(),
        avatarUrl: t.avatarUrl,
      })),
    };
  }
}
