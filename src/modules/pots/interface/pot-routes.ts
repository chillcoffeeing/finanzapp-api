import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { validate } from '../../../shared/http/validate.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import { AmountSchema, CreatePotSchema, IdParamSchema, UpdatePotSchema } from './pot-schemas.js';
import type { PotsController } from './pot-controller.js';

export const buildPotsRouter = (c: PotsController): Router => {
  const r = Router();
  r.use(authRequired);
  r.get('/', asyncHandler(c.list));
  r.post('/', validate(CreatePotSchema), asyncHandler(c.create));
  r.patch('/:id', validate(IdParamSchema, 'params'), validate(UpdatePotSchema), asyncHandler(c.update));
  r.delete('/:id', validate(IdParamSchema, 'params'), asyncHandler(c.delete));
  r.post('/:id/deposit', validate(IdParamSchema, 'params'), validate(AmountSchema), asyncHandler(c.deposit));
  r.post('/:id/withdraw', validate(IdParamSchema, 'params'), validate(AmountSchema), asyncHandler(c.withdraw));
  return r;
};
