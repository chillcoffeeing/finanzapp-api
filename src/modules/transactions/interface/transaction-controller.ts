import type { Request, Response } from 'express';
import type { ListTransactions } from '../application/list-transactions.js';
import type { CreateTransaction } from '../application/create-transaction.js';
import type { DeleteTransaction } from '../application/delete-transaction.js';

export class TransactionsController {
  constructor(
    private readonly listUC: ListTransactions,
    private readonly createUC: CreateTransaction,
    private readonly deleteUC: DeleteTransaction,
  ) {}

  list = async (req: Request, res: Response) => {
    const q = req.query as unknown as {
      q?: string;
      categoryId?: string;
      sort: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc' | 'name-desc';
      page: number;
      pageSize: number;
    };
    const result = await this.listUC.execute({ ...q, userId: req.userId! });
    res.json(result);
  };

  create = async (req: Request, res: Response) => {
    const body = req.body as {
      categoryId: string;
      counterparty: string;
      description: string;
      amount: string;
      date: Date;
      avatarUrl?: string | null;
      isRecurring?: boolean;
    };
    const result = await this.createUC.execute({ ...body, userId: req.userId! });
    res.status(201).json(result);
  };

  delete = async (req: Request, res: Response) => {
    await this.deleteUC.execute(req.params.id!, req.userId!);
    res.status(204).send();
  };
}
