import { NotFoundError } from '../../../shared/errors/app-error.js';
import type { ITransactionsRepository } from '../domain/transaction-types.js';

export class DeleteTransaction {
  constructor(private readonly repo: ITransactionsRepository) {}
  async execute(id: string, userId: string): Promise<void> {
    const ok = await this.repo.delete(id, userId);
    if (!ok) throw new NotFoundError('Transaction');
  }
}
