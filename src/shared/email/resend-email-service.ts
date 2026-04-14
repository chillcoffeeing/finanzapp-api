import { Resend } from 'resend';
import type { IEmailService, PasswordResetEmailParams } from './email-service.js';
import { passwordResetHtml, passwordResetSubject, passwordResetText } from './templates.js';

export class ResendEmailService implements IEmailService {
  private readonly resend: Resend;

  constructor(apiKey: string, private readonly from: string) {
    this.resend = new Resend(apiKey);
  }

  async sendPasswordResetEmail(p: PasswordResetEmailParams): Promise<void> {
    await this.resend.emails.send({
      from: this.from,
      to: p.to,
      subject: passwordResetSubject,
      text: passwordResetText(p),
      html: passwordResetHtml(p),
    });
  }
}
