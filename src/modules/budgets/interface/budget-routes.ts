import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { validate } from '../../../shared/http/validate.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import { CreateBudgetSchema, IdParamSchema, UpdateBudgetSchema } from './budget-schemas.js';
import type { BudgetsController } from './budget-controller.js';

export const buildBudgetsRouter = (c: BudgetsController): Router => {
  const r = Router();
  r.use(authRequired);
  r.get('/', asyncHandler(c.list));
  r.post('/', validate(CreateBudgetSchema), asyncHandler(c.create));
  r.patch('/:id', validate(IdParamSchema, 'params'), validate(UpdateBudgetSchema), asyncHandler(c.update));
  r.delete('/:id', validate(IdParamSchema, 'params'), asyncHandler(c.delete));
  return r;
};
