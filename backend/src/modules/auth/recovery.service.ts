import { createHash, randomBytes } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import argon2 from 'argon2';
import { DataSource } from 'typeorm';
import { RecoveryMail } from './recovery-mail';
import type { RecoveryPurpose } from './recovery-mail';

interface DeliveryRequest {
  email: string;
  purpose: RecoveryPurpose;
}

const digest = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class RecoveryService {
  private readonly logger = new Logger(RecoveryService.name);
  private readonly queue: DeliveryRequest[] = [];
  private workers = 0;

  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly mail: RecoveryMail,
  ) {}

  enqueue(email: string, purpose: RecoveryPurpose): boolean {
    if (!this.mail.isConfigured() || this.queue.length >= 128) return false;
    this.queue.push({ email, purpose });
    if (this.workers < 2) {
      this.workers++;
      setImmediate(() => void this.deliverPending());
    }
    return true;
  }

  private async deliverPending(): Promise<void> {
    try {
      let request: DeliveryRequest | undefined;
      while ((request = this.queue.shift())) {
        try {
          await this.issueAndDeliver(request);
        } catch {
          // Provider and database errors can contain addresses, parameters or HTTP credentials.
          this.logger.error('Recovery mail job failed');
        }
      }
    } finally {
      this.workers--;
    }
  }

  private async issueAndDeliver({ email, purpose }: DeliveryRequest): Promise<void> {
    const token = randomBytes(32).toString('base64url');
    const issued = await this.db.transaction(async (manager) => {
      const users: { id: string; email_verified_at: Date | null }[] = await manager.query(
        'SELECT id, email_verified_at FROM auth.users WHERE email = $1 AND disabled_at IS NULL FOR UPDATE', [email],
      );
      const user = users[0];
      if (!user || (purpose === 'email_verification' && user.email_verified_at)) return false;
      const [recent]: { count: number; cooldown: boolean }[] = await manager.query(
        `SELECT count(*)::int AS count,
                coalesce(bool_or(created_at > clock_timestamp() - interval '1 minute'), false) AS cooldown
         FROM auth.verification_tokens WHERE user_id = $1 AND purpose = $2
           AND created_at > clock_timestamp() - interval '1 hour'`, [user.id, purpose],
      );
      if (!recent || recent.cooldown || recent.count >= 5) return false;
      await manager.query(
        `UPDATE auth.verification_tokens SET invalidated_at = clock_timestamp()
         WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL AND invalidated_at IS NULL`, [user.id, purpose],
      );
      await manager.query(
        `INSERT INTO auth.verification_tokens (user_id, purpose, token_hash, expires_at)
         VALUES ($1, $2, $3, clock_timestamp() + ($4 * interval '1 minute'))`,
        [user.id, purpose, digest(token), purpose === 'email_verification' ? 1440 : 30],
      );
      return true;
    });

    if (issued) await this.mail.send(email, purpose, token);
  }

  async verify(token: string): Promise<void> {
    await this.consume(token, 'email_verification');
  }

  async reset(token: string, password: string): Promise<void> {
    await this.consume(token, 'password_reset', password);
  }

  private async consume(token: string, purpose: RecoveryPurpose, password?: string): Promise<void> {
    const hash = digest(token);
    const candidates: { user_id: string }[] = await this.db.query(
      `SELECT user_id FROM auth.verification_tokens
       WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND invalidated_at IS NULL
         AND expires_at > clock_timestamp()`, [hash, purpose],
    );
    const candidate = candidates[0];
    if (!candidate) throw new BadRequestException('Invalid or expired code');
    // Do expensive hashing outside the locks, then recheck the token atomically.
    const passwordHash = password === undefined ? undefined : await argon2.hash(password, { type: argon2.argon2id });
    await this.db.transaction(async (manager) => {
      const users: unknown[] = await manager.query(
        'SELECT id FROM auth.users WHERE id = $1 AND disabled_at IS NULL FOR UPDATE', [candidate.user_id],
      );
      if (!users.length) throw new BadRequestException('Invalid or expired code');
      const consumed: unknown[] = await manager.query(
        `WITH consumed AS (
           UPDATE auth.verification_tokens SET used_at = clock_timestamp()
           WHERE token_hash = $1 AND purpose = $2 AND user_id = $3
             AND used_at IS NULL AND invalidated_at IS NULL AND expires_at > clock_timestamp()
           RETURNING id
         ) SELECT id FROM consumed`, [hash, purpose, candidate.user_id],
      );
      if (!consumed.length) throw new BadRequestException('Invalid or expired code');
      if (passwordHash === undefined) {
        await manager.query(
          'UPDATE auth.users SET email_verified_at = coalesce(email_verified_at, clock_timestamp()) WHERE id = $1',
          [candidate.user_id],
        );
        return;
      }
      await manager.query('UPDATE auth.users SET password_hash = $2 WHERE id = $1', [candidate.user_id, passwordHash]);
      await manager.query(
        'UPDATE auth.sessions SET revoked_at = clock_timestamp() WHERE user_id = $1 AND revoked_at IS NULL',
        [candidate.user_id],
      );
    });
  }
}
