import type { CreateInput, ITransactionsRepository, TransactionDTO } from '../domain/transaction-types.js';

export class CreateTransaction {
  constructor(private readonly repo: ITransactionsRepository) {}
  execute(input: CreateInput): Promise<TransactionDTO> {
    return this.repo.create(input);
  }
}
