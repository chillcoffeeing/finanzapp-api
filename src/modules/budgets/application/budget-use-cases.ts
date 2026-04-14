import { ConflictError, NotFoundError } from '../../../shared/errors/app-error.js';
import type { BudgetDTO, CreateInput, IBudgetsRepository, UpdateInput } from '../domain/budget-types.js';

export class ListBudgets {
  constructor(private readonly repo: IBudgetsRepository) {}
  execute(userId: string): Promise<BudgetDTO[]> {
    return this.repo.listWithSpent(userId);
  }
}

export class CreateBudget {
  constructor(private readonly repo: IBudgetsRepository) {}
  async execute(input: CreateInput): Promise<BudgetDTO> {
    try {
      return await this.repo.create(input);
    } catch (err) {
      if ((err as { code?: string }).code === 'P2002') {
        throw new ConflictError('Budget already exists for this category');
      }
      throw err;
    }
  }
}

export class UpdateBudget {
  constructor(private readonly repo: IBudgetsRepository) {}
  async execute(input: UpdateInput): Promise<BudgetDTO> {
    const updated = await this.repo.update(input);
    if (!updated) throw new NotFoundError('Budget');
    return updated;
  }
}

export class DeleteBudget {
  constructor(private readonly repo: IBudgetsRepository) {}
  async execute(id: string, userId: string): Promise<void> {
    const ok = await this.repo.delete(id, userId);
    if (!ok) throw new NotFoundError('Budget');
  }
}
