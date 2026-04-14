import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { PrismaTransactionsRepository } from './infrastructure/prisma-transactions-repository.js';
import { ListTransactions } from './application/list-transactions.js';
import { CreateTransaction } from './application/create-transaction.js';
import { DeleteTransaction } from './application/delete-transaction.js';
import { TransactionsController } from './interface/transaction-controller.js';
import { buildTransactionsRouter } from './interface/transaction-routes.js';

export const buildTransactionsModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  const repo = new PrismaTransactionsRepository(deps.prisma);
  const controller = new TransactionsController(
    new ListTransactions(repo),
    new CreateTransaction(repo),
    new DeleteTransaction(repo),
  );
  return { router: buildTransactionsRouter(controller) };
};
