import type { Logger } from 'pino';
import type { IEmailService, PasswordResetEmailParams } from './email-service.js';

/**
 * Dev fallback when no RESEND_API_KEY is configured. Logs the reset URL
 * so the developer can copy it from the API logs without sending real emails.
 */
export class ConsoleEmailService implements IEmailService {
  constructor(private readonly logger: Logger) {}

  async sendPasswordResetEmail(p: PasswordResetEmailParams): Promise<void> {
    this.logger.warn(
      { to: p.to, name: p.name, resetUrl: p.resetUrl, expiresInMinutes: p.expiresInMinutes },
      '[ConsoleEmailService] Password reset email NOT sent (no RESEND_API_KEY). Open this URL to reset:',
    );
  }
}
