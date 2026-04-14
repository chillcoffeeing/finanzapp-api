import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import { GetOverview } from './application/get-overview.js';
import { buildOverviewRouter } from './interface/overview-routes.js';

export const buildOverviewModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  return { router: buildOverviewRouter(new GetOverview(deps.prisma)) };
};
