import type { ITransactionsRepository, ListFilters, ListResult } from '../domain/transaction-types.js';

export class ListTransactions {
  constructor(private readonly repo: ITransactionsRepository) {}
  execute(filters: ListFilters): Promise<ListResult> {
    return this.repo.list(filters);
  }
}
