import argon2 from 'argon2';
import type { IPasswordHasher } from '../domain/auth-types.js';

export class Argon2PasswordHasher implements IPasswordHasher {
  hash(password: string) {
    return argon2.hash(password);
  }
  verify(hash: string, password: string) {
    return argon2.verify(hash, password);
  }
}
