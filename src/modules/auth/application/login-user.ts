import { UnauthorizedError } from '../../../shared/errors/app-error.js';
import type { IPasswordHasher, ITokenIssuer, IUsersRepository, AuthResult } from '../domain/auth-types.js';

export class LoginUser {
  constructor(
    private readonly users: IUsersRepository,
    private readonly hasher: IPasswordHasher,
    private readonly tokens: ITokenIssuer,
  ) {}

  async execute(input: { email: string; password: string }): Promise<AuthResult> {
    const user = await this.users.findByEmail(input.email);
    if (!user) throw new UnauthorizedError('Invalid credentials');
    const ok = await this.hasher.verify(user.passwordHash, input.password);
    if (!ok) throw new UnauthorizedError('Invalid credentials');
    const token = await this.tokens.issue(user.id);
    return { token, user: { id: user.id, email: user.email, name: user.name } };
  }
}
