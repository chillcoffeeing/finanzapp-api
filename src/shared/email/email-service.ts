export interface PasswordResetEmailParams {
  to: string;
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}

export interface IEmailService {
  sendPasswordResetEmail(params: PasswordResetEmailParams): Promise<void>;
}
