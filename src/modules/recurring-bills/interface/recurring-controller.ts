import type { Request, Response } from 'express';
import type {
  GetRecurringSummary,
  ListRecurringBills,
} from '../application/list-recurring-bills.js';

export class RecurringBillsController {
  constructor(
    private readonly listUC: ListRecurringBills,
    private readonly summaryUC: GetRecurringSummary,
  ) {}

  list = async (req: Request, res: Response) => {
    const items = await this.listUC.execute(req.userId!);
    res.json({ items });
  };

  summary = async (req: Request, res: Response) => {
    const s = await this.summaryUC.execute(req.userId!);
    res.json(s);
  };
}
