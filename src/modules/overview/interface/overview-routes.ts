import { Router } from 'express';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import type { GetOverview } from '../application/get-overview.js';

export const buildOverviewRouter = (uc: GetOverview): Router => {
  const r = Router();
  r.use(authRequired);
  r.get('/', asyncHandler(async (req, res) => {
    const data = await uc.execute(req.userId!);
    res.json(data);
  }));
  return r;
};
