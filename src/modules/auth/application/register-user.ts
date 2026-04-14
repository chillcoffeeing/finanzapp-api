import { ConflictError } from '../../../shared/errors/app-error.js';
import type { IPasswordHasher, ITokenIssuer, IUsersRepository, AuthResult } from '../domain/auth-types.js';

export class RegisterUser {
  constructor(
    private readonly users: IUsersRepository,
    private readonly hasher: IPasswordHasher,
    private readonly tokens: ITokenIssuer,
  ) {}

  async execute(input: { email: string; name: string; password: string }): Promise<AuthResult> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) throw new ConflictError('Email already registered');
    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.create({ email: input.email, name: input.name, passwordHash });
    const token = await this.tokens.issue(user.id);
    return { token, user };
  }
}
