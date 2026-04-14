import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { asyncHandler } from '../../shared/http/async-handler.js';
import { authRequired } from '../../shared/http/auth-middleware.js';

export const buildCategoriesModule = (deps: { prisma: PrismaClient }): { router: Router } => {
  const r = Router();
  r.use(authRequired);
  r.get('/', asyncHandler(async (_req, res) => {
    const items = await deps.prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json({ items });
  }));
  return { router: r };
};
