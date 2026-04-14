export type BillStatus = 'paid' | 'upcoming' | 'due-soon' | 'overdue';

export interface RecurringBillDTO {
  id: string;
  categoryId: string;
  categoryName: string;
  counterparty: string;
  avatarUrl: string | null;
  amount: string;
  dayOfMonth: number;
  nextDueAt: string;
  status: BillStatus;
  lastPaidAt: string | null;
}

export interface Summary {
  paidTotal: string;
  upcomingTotal: string;
  dueSoonTotal: string;
  count: number;
}

export interface IRecurringBillsRepository {
  listForUser(userId: string): Promise<RecurringBillDTO[]>;
  summary(userId: string): Promise<Summary>;
}
