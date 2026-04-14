import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import type { RecurringBillsController } from './recurring-controller.js';

export const buildRecurringBillsRouter = (c: RecurringBillsController): Router => {
  const r = Router();
  r.use(authRequired);
  r.get('/', asyncHandler(c.list));
  r.get('/summary', asyncHandler(c.summary));
  return r;
};
