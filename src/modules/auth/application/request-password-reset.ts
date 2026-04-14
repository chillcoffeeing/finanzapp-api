import { createHash, randomBytes } from 'node:crypto';
import type { IUsersRepository, IPasswordResetTokensRepository } from '../domain/auth-types.js';
import type { IEmailService } from '../../../shared/email/email-service.js';

const TOKEN_TTL_MINUTES = 30;

export class RequestPasswordReset {
  constructor(
    private readonly users: IUsersRepository,
    private readonly tokens: IPasswordResetTokensRepository,
    private readonly email: IEmailService,
    private readonly appUrl: string,
  ) {}

  /**
   * Always resolves successfully — never reveals whether the email exists,
   * to prevent account enumeration. Sends the email only when the user is real.
   */
  async execute(input: { email: string }): Promise<void> {
    const user = await this.users.findByEmail(input.email);
    if (!user) return;

    // Invalidate any outstanding tokens for this user
    await this.tokens.invalidateAllForUser(user.id);

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60_000);

    await this.tokens.create({ userId: user.id, tokenHash, expiresAt });

    const resetUrl = `${this.appUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
    await this.email.sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
      expiresInMinutes: TOKEN_TTL_MINUTES,
    });
  }
}
