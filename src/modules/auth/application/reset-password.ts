import { createHash } from 'node:crypto';
import { ValidationError } from '../../../shared/errors/app-error.js';
import type {
  IUsersRepository,
  IPasswordResetTokensRepository,
  IPasswordHasher,
} from '../domain/auth-types.js';

export class ResetPassword {
  constructor(
    private readonly users: IUsersRepository,
    private readonly tokens: IPasswordResetTokensRepository,
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute(input: { token: string; newPassword: string }): Promise<void> {
    const tokenHash = createHash('sha256').update(input.token).digest('hex');
    const record = await this.tokens.findValidByHash(tokenHash);
    if (!record) {
      throw new ValidationError(
        { token: 'invalid or expired' },
        'El enlace ya no es válido. Solicita uno nuevo.',
      );
    }

    const passwordHash = await this.hasher.hash(input.newPassword);
    await this.users.updatePasswordHash(record.userId, passwordHash);
    await this.tokens.markUsed(record.id);
  }
}
