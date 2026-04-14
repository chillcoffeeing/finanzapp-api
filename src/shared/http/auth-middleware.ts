import type { RequestHandler } from 'express';
import { jwtVerify } from 'jose';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../errors/app-error.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const secret = new TextEncoder().encode(env.JWT_SECRET);

export const authRequired: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new UnauthorizedError('Missing bearer token');
    const token = header.slice(7);
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub) throw new UnauthorizedError('Invalid token');
    req.userId = payload.sub;
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) next(err);
    else next(new UnauthorizedError('Invalid or expired token'));
  }
};
