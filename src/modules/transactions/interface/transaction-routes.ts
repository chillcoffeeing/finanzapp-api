import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { validate } from '../../../shared/http/validate.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import { CreateSchema, IdParamSchema, ListQuerySchema } from './transaction-schemas.js';
import type { TransactionsController } from './transaction-controller.js';

export const buildTransactionsRouter = (controller: TransactionsController): Router => {
  const r = Router();
  r.use(authRequired);
  r.get('/', validate(ListQuerySchema, 'query'), asyncHandler(controller.list));
  r.post('/', validate(CreateSchema), asyncHandler(controller.create));
  r.delete('/:id', validate(IdParamSchema, 'params'), asyncHandler(controller.delete));
  return r;
};
