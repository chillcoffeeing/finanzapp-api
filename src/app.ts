import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import type { PrismaClient } from '@prisma/client';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './shared/http/error-handler.js';
import { NotFoundError } from './shared/errors/app-error.js';
import { buildAuthModule } from './modules/auth/index.js';
import { buildTransactionsModule } from './modules/transactions/index.js';
import { buildBudgetsModule } from './modules/budgets/index.js';
import { buildPotsModule } from './modules/pots/index.js';
import { buildRecurringBillsModule } from './modules/recurring-bills/index.js';
import { buildOverviewModule } from './modules/overview/index.js';
import { buildCategoriesModule } from './modules/categories/index.js';

export const buildApp = (prisma: PrismaClient): Express => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ logger }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', ts: new Date().toISOString() });
  });

  const limiter = rateLimit({
    windowMs: 60_000,
    limit: env.NODE_ENV === 'production' ? 120 : 1000,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  const auth = buildAuthModule({
    prisma,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    appUrl: env.APP_URL,
    resendApiKey: env.RESEND_API_KEY,
    emailFrom: env.EMAIL_FROM,
    logger,
  });
  const transactions = buildTransactionsModule({ prisma });
  const budgets = buildBudgetsModule({ prisma });
  const pots = buildPotsModule({ prisma });
  const recurring = buildRecurringBillsModule({ prisma });
  const overview = buildOverviewModule({ prisma });
  const categories = buildCategoriesModule({ prisma });

  app.use('/api/auth', auth.router);
  app.use('/api/categories', categories.router);
  app.use('/api/transactions', transactions.router);
  app.use('/api/budgets', budgets.router);
  app.use('/api/pots', pots.router);
  app.use('/api/recurring-bills', recurring.router);
  app.use('/api/overview', overview.router);

  app.use((_req, _res, next) => next(new NotFoundError('Route')));
  app.use(errorHandler);

  return app;
};
