import { SignJWT } from 'jose';
import type { ITokenIssuer } from '../domain/auth-types.js';

export class JoseTokenIssuer implements ITokenIssuer {
  private readonly secret: Uint8Array;
  constructor(secret: string, private readonly expiresIn: string) {
    this.secret = new TextEncoder().encode(secret);
  }
  async issue(subject: string): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(subject)
      .setIssuedAt()
      .setExpirationTime(this.expiresIn)
      .sign(this.secret);
  }
}
