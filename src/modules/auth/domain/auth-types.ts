export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

export interface IUsersRepository {
  findByEmail(email: string): Promise<{ id: string; email: string; name: string; passwordHash: string } | null>;
  findById(id: string): Promise<AuthUser | null>;
  create(data: { email: string; name: string; passwordHash: string }): Promise<AuthUser>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
}

export interface PasswordResetTokenRecord {
  id: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface IPasswordResetTokensRepository {
  create(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void>;
  findValidByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  markUsed(id: string): Promise<void>;
  invalidateAllForUser(userId: string): Promise<void>;
}

export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  verify(hash: string, password: string): Promise<boolean>;
}

export interface ITokenIssuer {
  issue(subject: string): Promise<string>;
}
