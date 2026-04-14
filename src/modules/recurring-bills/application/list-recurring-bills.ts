import type {
  IRecurringBillsRepository,
  RecurringBillDTO,
  Summary,
} from '../domain/recurring-types.js';

export class ListRecurringBills {
  constructor(private readonly repo: IRecurringBillsRepository) {}
  execute(userId: string): Promise<RecurringBillDTO[]> {
    return this.repo.listForUser(userId);
  }
}

export class GetRecurringSummary {
  constructor(private readonly repo: IRecurringBillsRepository) {}
  execute(userId: string): Promise<Summary> {
    return this.repo.summary(userId);
  }
}
