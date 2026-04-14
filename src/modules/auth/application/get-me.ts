import { NotFoundError } from '../../../shared/errors/app-error.js';
import type { IUsersRepository, AuthUser } from '../domain/auth-types.js';

export class GetMe {
  constructor(private readonly users: IUsersRepository) {}
  async execute(userId: string): Promise<AuthUser> {
    const u = await this.users.findById(userId);
    if (!u) throw new NotFoundError('User');
    return u;
  }
}
