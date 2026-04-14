import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { PrismaPotsRepository } from './infrastructure/prisma-pots-repository.js';
import {
  CreatePot,
  DeletePot,
  DepositPot,
  ListPots,
  UpdatePot,
  WithdrawPot,
} from './application/pot-use-cases.js';
import { PotsController } from './interface/pot-controller.js';
import { buildPotsRouter } from './interface/pot-routes.js';

export const buildPotsModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  const repo = new PrismaPotsRepository(deps.prisma);
  const controller = new PotsController(
    new ListPots(repo),
    new CreatePot(repo),
    new UpdatePot(repo),
    new DeletePot(repo),
    new DepositPot(repo),
    new WithdrawPot(repo),
  );
  return { router: buildPotsRouter(controller) };
};
