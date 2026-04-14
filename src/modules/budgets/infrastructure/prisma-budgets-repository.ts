import type { Prisma, PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import { startOfMonth, endOfMonth } from 'date-fns';
import type { BudgetDTO, CreateInput, IBudgetsRepository, UpdateInput } from '../domain/budget-types.js';
import { decimalToString } from '../../../shared/utils/money.js';

type WithCategory = Prisma.BudgetGetPayload<{ include: { category: true } }>;

export class PrismaBudgetsRepository implements IBudgetsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async listWithSpent(userId: string): Promise<BudgetDTO[]> {
    const now = new Date();
    const from = startOfMonth(now);
    const to = endOfMonth(now);

    const budgets = await this.prisma.budget.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { createdAt: 'asc' },
    });

    const spent = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        date: { gte: from, lte: to },
        amount: { lt: 0 },
        categoryId: { in: budgets.map((b) => b.categoryId) },
      },
      _sum: { amount: true },
    });

    const spentByCat = new Map<string, Decimal>();
    for (const s of spent) {
      spentByCat.set(s.categoryId, new Decimal(s._sum.amount?.toString() ?? '0').abs());
    }

    return budgets.map((b: WithCategory) => {
      const spentVal = spentByCat.get(b.categoryId) ?? new Decimal(0);
      const maxVal = new Decimal(b.maximum.toString());
      return {
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category.name,
        categorySlug: b.category.slug,
        maximum: decimalToString(maxVal),
        spent: decimalToString(spentVal),
        remaining: decimalToString(Decimal.max(maxVal.minus(spentVal), 0)),
        themeColor: b.themeColor,
      };
    });
  }

  async create(input: CreateInput): Promise<BudgetDTO> {
    const b = await this.prisma.budget.create({
      data: {
        userId: input.userId,
        categoryId: input.categoryId,
        maximum: input.maximum,
        themeColor: input.themeColor,
      },
      include: { category: true },
    });
    return {
      id: b.id,
      categoryId: b.categoryId,
      categoryName: b.category.name,
      categorySlug: b.category.slug,
      maximum: decimalToString(b.maximum),
      spent: '0.00',
      remaining: decimalToString(b.maximum),
      themeColor: b.themeColor,
    };
  }

  async update(input: UpdateInput): Promise<BudgetDTO | null> {
    const existing = await this.prisma.budget.findFirst({
      where: { id: input.id, userId: input.userId },
    });
    if (!existing) return null;
    const b = await this.prisma.budget.update({
      where: { id: input.id },
      data: {
        ...(input.maximum ? { maximum: input.maximum } : {}),
        ...(input.themeColor ? { themeColor: input.themeColor } : {}),
      },
      include: { category: true },
    });
    return {
      id: b.id,
      categoryId: b.categoryId,
      categoryName: b.category.name,
      categorySlug: b.category.slug,
      maximum: decimalToString(b.maximum),
      spent: '0.00',
      remaining: decimalToString(b.maximum),
      themeColor: b.themeColor,
    };
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const r = await this.prisma.budget.deleteMany({ where: { id, userId } });
    return r.count > 0;
  }
}
