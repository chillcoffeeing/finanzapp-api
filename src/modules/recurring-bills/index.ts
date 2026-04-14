import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { PrismaRecurringBillsRepository } from './infrastructure/prisma-recurring-bills-repository.js';
import { GetRecurringSummary, ListRecurringBills } from './application/list-recurring-bills.js';
import { RecurringBillsController } from './interface/recurring-controller.js';
import { buildRecurringBillsRouter } from './interface/recurring-routes.js';

export const buildRecurringBillsModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  const repo = new PrismaRecurringBillsRepository(deps.prisma);
  const controller = new RecurringBillsController(
    new ListRecurringBills(repo),
    new GetRecurringSummary(repo),
  );
  return { router: buildRecurringBillsRouter(controller) };
};
