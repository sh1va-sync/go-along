import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Environment } from '../../config/environment';

export type RecoveryPurpose = 'email_verification' | 'password_reset';

export abstract class RecoveryMail {
  abstract isConfigured(): boolean;
  abstract send(email: string, purpose: RecoveryPurpose, token: string): Promise<void>;
}

@Injectable()
export class ResendRecoveryMail implements RecoveryMail {
  constructor(private readonly config: ConfigService<Environment, true>) {}

  isConfigured(): boolean {
    return Boolean(this.config.get('NODE_ENV', { infer: true }) !== 'test' &&
      this.config.get('RESEND_API_KEY', { infer: true }) &&
      this.config.get('AUTH_MAIL_FROM', { infer: true }));
  }

  async send(email: string, purpose: RecoveryPurpose, token: string): Promise<void> {
    const key = this.config.get('RESEND_API_KEY', { infer: true });
    const from = this.config.get('AUTH_MAIL_FROM', { infer: true });
    if (!key || !from || this.config.get('NODE_ENV', { infer: true }) === 'test') {
      throw new Error('Recovery mail is unavailable');
    }

    const verify = purpose === 'email_verification';
    const subject = verify ? 'Verify your goAlong email' : 'Reset your goAlong password';
    const minutes = verify ? 1440 : 30;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: [email], subject,
        text: `${subject}\n\nCode: ${token}\n\nThis code expires in ${minutes} minutes and can only be used once. If you did not request this, you can ignore this email.`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error(`Recovery mail provider returned HTTP ${response.status}`);
  }
}
