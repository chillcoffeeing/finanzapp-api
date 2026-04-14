import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../../shared/http/async-handler.js';
import { validate } from '../../../shared/http/validate.js';
import { authRequired } from '../../../shared/http/auth-middleware.js';
import {
  ForgotPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResetPasswordSchema,
} from './auth-schemas.js';
import type { AuthController } from './auth-controller.js';

// Tighter limit for sensitive flows so an attacker can't enumerate or brute-force
const sensitiveLimiter = rateLimit({
  windowMs: 60_000 * 15,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

export const buildAuthRouter = (controller: AuthController): Router => {
  const r = Router();
  r.post('/register', validate(RegisterSchema), asyncHandler(controller.register));
  r.post('/login', validate(LoginSchema), asyncHandler(controller.login));
  r.get('/me', authRequired, asyncHandler(controller.me));
  r.post(
    '/forgot-password',
    sensitiveLimiter,
    validate(ForgotPasswordSchema),
    asyncHandler(controller.forgotPassword),
  );
  r.post(
    '/reset-password',
    sensitiveLimiter,
    validate(ResetPasswordSchema),
    asyncHandler(controller.resetPassword),
  );
  return r;
};
