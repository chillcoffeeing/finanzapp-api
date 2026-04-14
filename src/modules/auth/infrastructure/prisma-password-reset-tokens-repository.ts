import type { PrismaClient } from '@prisma/client';
import type {
  IPasswordResetTokensRepository,
  PasswordResetTokenRecord,
} from '../domain/auth-types.js';

export class PrismaPasswordResetTokensRepository implements IPasswordResetTokensRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void> {
    await this.prisma.passwordResetToken.create({ data: input });
  }

  async findValidByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null> {
    const t = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!t) return null;
    if (t.usedAt) return null;
    if (t.expiresAt.getTime() < Date.now()) return null;
    return { id: t.id, userId: t.userId, expiresAt: t.expiresAt, usedAt: t.usedAt };
  }

  async markUsed(id: string): Promise<void> {
    await this.prisma.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidateAllForUser(userId: string): Promise<void> {
    await this.prisma.passwordResetToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }
}
