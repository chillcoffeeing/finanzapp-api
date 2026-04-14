import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { PrismaBudgetsRepository } from './infrastructure/prisma-budgets-repository.js';
import { CreateBudget, DeleteBudget, ListBudgets, UpdateBudget } from './application/budget-use-cases.js';
import { BudgetsController } from './interface/budget-controller.js';
import { buildBudgetsRouter } from './interface/budget-routes.js';

export const buildBudgetsModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  const repo = new PrismaBudgetsRepository(deps.prisma);
  const controller = new BudgetsController(
    new ListBudgets(repo),
    new CreateBudget(repo),
    new UpdateBudget(repo),
    new DeleteBudget(repo),
  );
  return { router: buildBudgetsRouter(controller) };
};
