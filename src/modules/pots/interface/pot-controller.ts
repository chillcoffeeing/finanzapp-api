import type { Request, Response } from 'express';
import type {
  CreatePot,
  DeletePot,
  DepositPot,
  ListPots,
  UpdatePot,
  WithdrawPot,
} from '../application/pot-use-cases.js';

export class PotsController {
  constructor(
    private readonly listUC: ListPots,
    private readonly createUC: CreatePot,
    private readonly updateUC: UpdatePot,
    private readonly deleteUC: DeletePot,
    private readonly depositUC: DepositPot,
    private readonly withdrawUC: WithdrawPot,
  ) {}

  list = async (req: Request, res: Response) => {
    const items = await this.listUC.execute(req.userId!);
    res.json({ items });
  };

  create = async (req: Request, res: Response) => {
    const body = req.body as { name: string; target: string; themeColor: string };
    const p = await this.createUC.execute({ ...body, userId: req.userId! });
    res.status(201).json(p);
  };

  update = async (req: Request, res: Response) => {
    const body = req.body as { name?: string; target?: string; themeColor?: string };
    const p = await this.updateUC.execute({ ...body, id: req.params.id!, userId: req.userId! });
    res.json(p);
  };

  delete = async (req: Request, res: Response) => {
    await this.deleteUC.execute(req.params.id!, req.userId!);
    res.status(204).send();
  };

  deposit = async (req: Request, res: Response) => {
    const { amount } = req.body as { amount: string };
    const p = await this.depositUC.execute(req.params.id!, req.userId!, amount);
    res.json(p);
  };

  withdraw = async (req: Request, res: Response) => {
    const { amount } = req.body as { amount: string };
    const p = await this.withdrawUC.execute(req.params.id!, req.userId!, amount);
    res.json(p);
  };
}
