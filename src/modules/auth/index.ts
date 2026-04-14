import type { PrismaClient } from '@prisma/client';
import type { Router } from 'express';
import type { Logger } from 'pino';
import { PrismaUsersRepository } from './infrastructure/prisma-users-repository.js';
import { PrismaPasswordResetTokensRepository } from './infrastructure/prisma-password-reset-tokens-repository.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { JoseTokenIssuer } from './infrastructure/jose-token-issuer.js';
import { RegisterUser } from './application/register-user.js';
import { LoginUser } from './application/login-user.js';
import { GetMe } from './application/get-me.js';
import { RequestPasswordReset } from './application/request-password-reset.js';
import { ResetPassword } from './application/reset-password.js';
import { AuthController } from './interface/auth-controller.js';
import { buildAuthRouter } from './interface/auth-routes.js';
import { ResendEmailService } from '../../shared/email/resend-email-service.js';
import { ConsoleEmailService } from '../../shared/email/console-email-service.js';
import type { IEmailService } from '../../shared/email/email-service.js';

export const buildAuthModule = (deps: {
  prisma: PrismaClient;
  jwtSecret: string;
  jwtExpiresIn: string;
  appUrl: string;
  resendApiKey?: string;
  emailFrom: string;
  logger: Logger;
}): { router: Router } => {
  const usersRepo = new PrismaUsersRepository(deps.prisma);
  const tokensRepo = new PrismaPasswordResetTokensRepository(deps.prisma);
  const hasher = new Argon2PasswordHasher();
  const tokens = new JoseTokenIssuer(deps.jwtSecret, deps.jwtExpiresIn);

  const email: IEmailService = deps.resendApiKey
    ? new ResendEmailService(deps.resendApiKey, deps.emailFrom)
    : new ConsoleEmailService(deps.logger);

  if (!deps.resendApiKey) {
    deps.logger.warn(
      'RESEND_API_KEY not set — password reset emails will be logged to console (dev mode).',
    );
  }

  const controller = new AuthController(
    new RegisterUser(usersRepo, hasher, tokens),
    new LoginUser(usersRepo, hasher, tokens),
    new GetMe(usersRepo),
    new RequestPasswordReset(usersRepo, tokensRepo, email, deps.appUrl),
    new ResetPassword(usersRepo, tokensRepo, hasher),
  );
  return { router: buildAuthRouter(controller) };
};
