import Decimal from 'decimal.js';
import { AppError, NotFoundError, ValidationError } from '../../../shared/errors/app-error.js';
import type { CreateInput, IPotsRepository, PotDTO, UpdateInput } from '../domain/pot-types.js';

export class ListPots {
  constructor(private readonly repo: IPotsRepository) {}
  execute(userId: string): Promise<PotDTO[]> {
    return this.repo.list(userId);
  }
}

export class CreatePot {
  constructor(private readonly repo: IPotsRepository) {}
  execute(input: CreateInput): Promise<PotDTO> {
    return this.repo.create(input);
  }
}

export class UpdatePot {
  constructor(private readonly repo: IPotsRepository) {}
  async execute(input: UpdateInput): Promise<PotDTO> {
    const p = await this.repo.update(input);
    if (!p) throw new NotFoundError('Pot');
    return p;
  }
}

export class DeletePot {
  constructor(private readonly repo: IPotsRepository) {}
  async execute(id: string, userId: string): Promise<void> {
    const ok = await this.repo.delete(id, userId);
    if (!ok) throw new NotFoundError('Pot');
  }
}

export class DepositPot {
  constructor(private readonly repo: IPotsRepository) {}
  async execute(id: string, userId: string, amount: string): Promise<PotDTO> {
    const amt = new Decimal(amount);
    if (!amt.isPositive()) throw new ValidationError({ amount: 'must be positive' });
    const p = await this.repo.adjustTotal(id, userId, amt.toFixed(2));
    if (!p) throw new NotFoundError('Pot');
    return p;
  }
}

export class WithdrawPot {
  constructor(private readonly repo: IPotsRepository) {}
  async execute(id: string, userId: string, amount: string): Promise<PotDTO> {
    const amt = new Decimal(amount);
    if (!amt.isPositive()) throw new ValidationError({ amount: 'must be positive' });
    try {
      const p = await this.repo.adjustTotal(id, userId, amt.negated().toFixed(2));
      if (!p) throw new NotFoundError('Pot');
      return p;
    } catch (err) {
      if ((err as Error).message === 'INSUFFICIENT_POT_BALANCE') {
        throw new AppError('Insufficient pot balance', 422, 'INSUFFICIENT_FUNDS');
      }
      throw err;
    }
  }
}
