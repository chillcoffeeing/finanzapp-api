import type { Request, Response } from 'express';
import type { CreateBudget, DeleteBudget, ListBudgets, UpdateBudget } from '../application/budget-use-cases.js';

export class BudgetsController {
  constructor(
    private readonly listUC: ListBudgets,
    private readonly createUC: CreateBudget,
    private readonly updateUC: UpdateBudget,
    private readonly deleteUC: DeleteBudget,
  ) {}

  list = async (req: Request, res: Response) => {
    const items = await this.listUC.execute(req.userId!);
    res.json({ items });
  };

  create = async (req: Request, res: Response) => {
    const body = req.body as { categoryId: string; maximum: string; themeColor: string };
    const b = await this.createUC.execute({ ...body, userId: req.userId! });
    res.status(201).json(b);
  };

  update = async (req: Request, res: Response) => {
    const body = req.body as { maximum?: string; themeColor?: string };
    const b = await this.updateUC.execute({ ...body, id: req.params.id!, userId: req.userId! });
    res.json(b);
  };

  delete = async (req: Request, res: Response) => {
    await this.deleteUC.execute(req.params.id!, req.userId!);
    res.status(204).send();
  };
}
