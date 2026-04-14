import type { PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import {
  addMonths,
  differenceInCalendarDays,
  getDaysInMonth,
  isSameMonth,
  setDate,
  startOfDay,
} from 'date-fns';
import type {
  BillStatus,
  IRecurringBillsRepository,
  RecurringBillDTO,
  Summary,
} from '../domain/recurring-types.js';
import { decimalToString } from '../../../shared/utils/money.js';

const computeNextDue = (dayOfMonth: number, today: Date): Date => {
  const cappedThisMonth = Math.min(dayOfMonth, getDaysInMonth(today));
  const candidate = startOfDay(setDate(today, cappedThisMonth));
  if (candidate.getTime() >= startOfDay(today).getTime()) return candidate;
  const next = addMonths(today, 1);
  const cappedNext = Math.min(dayOfMonth, getDaysInMonth(next));
  return startOfDay(setDate(next, cappedNext));
};

const computeStatus = (nextDueAt: Date, lastPaidAt: Date | null, today: Date): BillStatus => {
  if (lastPaidAt && isSameMonth(lastPaidAt, today)) return 'paid';
  const daysUntil = differenceInCalendarDays(nextDueAt, today);
  if (daysUntil < 0) return 'overdue';
  if (daysUntil <= 5) return 'due-soon';
  return 'upcoming';
};

export class PrismaRecurringBillsRepository implements IRecurringBillsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private async loadRaw(userId: string) {
    const today = new Date();
    const rows = await this.prisma.recurringBill.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { dayOfMonth: 'asc' },
    });
    return rows.map((r) => {
      const nextDueAt = computeNextDue(r.dayOfMonth, today);
      const status = computeStatus(nextDueAt, r.lastPaidAt, today);
      const dto: RecurringBillDTO = {
        id: r.id,
        categoryId: r.categoryId,
        categoryName: r.category.name,
        counterparty: r.counterparty,
        avatarUrl: r.avatarUrl,
        amount: decimalToString(r.amount),
        dayOfMonth: r.dayOfMonth,
        nextDueAt: nextDueAt.toISOString(),
        status,
        lastPaidAt: r.lastPaidAt?.toISOString() ?? null,
      };
      return dto;
    });
  }

  listForUser(userId: string): Promise<RecurringBillDTO[]> {
    return this.loadRaw(userId);
  }

  async summary(userId: string): Promise<Summary> {
    const list = await this.loadRaw(userId);
    let paid = new Decimal(0);
    let upcoming = new Decimal(0);
    let dueSoon = new Decimal(0);
    for (const b of list) {
      const a = new Decimal(b.amount);
      if (b.status === 'paid') paid = paid.plus(a);
      else if (b.status === 'due-soon' || b.status === 'overdue') dueSoon = dueSoon.plus(a);
      else upcoming = upcoming.plus(a);
    }
    return {
      paidTotal: paid.toFixed(2),
      upcomingTotal: upcoming.toFixed(2),
      dueSoonTotal: dueSoon.toFixed(2),
      count: list.length,
    };
  }
}
