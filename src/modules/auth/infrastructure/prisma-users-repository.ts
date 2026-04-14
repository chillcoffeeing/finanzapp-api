import type { PrismaClient } from '@prisma/client';
import type { IUsersRepository, AuthUser } from '../domain/auth-types.js';

export class PrismaUsersRepository implements IUsersRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string) {
    const u = await this.prisma.user.findUnique({ where: { email } });
    if (!u) return null;
    return { id: u.id, email: u.email, name: u.name, passwordHash: u.passwordHash };
  }

  async findById(id: string): Promise<AuthUser | null> {
    const u = await this.prisma.user.findUnique({ where: { id } });
    return u ? { id: u.id, email: u.email, name: u.name } : null;
  }

  async create(data: { email: string; name: string; passwordHash: string }): Promise<AuthUser> {
    const u = await this.prisma.user.create({ data });
    return { id: u.id, email: u.email, name: u.name };
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  }
}
