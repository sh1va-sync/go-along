import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectDataSource } from '@nestjs/typeorm';
import argon2 from 'argon2';
import { DataSource } from 'typeorm';
import type { Environment } from '../../config/environment';
import type { ActiveSessionDto, ActiveSessionPageDto } from './session.dto';

export const accessLifetime = 300;
export const issuer = 'goalong-api';
export const audience = 'goalong-client';
const sessionDays = 30;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const newToken = (id: string) => `${id}.${randomBytes(32).toString('base64url')}`;

interface LoginUser { id: string; password_hash: string; disabled_at: Date | null }
interface SessionRow {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  expires_at: Date;
  revoked_at: Date | null;
  disabled_at: Date | null;
}

export interface SessionPrincipal { sub: string; sid: string }

@Injectable()
export class SessionService {
  private dummyHash?: Promise<string>;

  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Environment, true>,
  ) {}

  private signingKey(): Buffer {
    const key = this.config.get('AUTH_JWT_SECRET', { infer: true });
    if (!key) throw new ServiceUnavailableException();
    return Buffer.from(key, 'hex');
  }

  private async issue(principal: SessionPrincipal, refreshToken: string, expiresAt: Date, key: Buffer) {
    const accessToken = await this.jwt.signAsync(principal, {
      secret: key, algorithm: 'HS256', issuer, audience, expiresIn: accessLifetime,
    });
    return { accessToken, refreshToken, expiresAt };
  }

  async login(email: string, password: string, clientType: 'web' | 'native') {
    const key = this.signingKey();
    const users: LoginUser[] = await this.db.query(
      'SELECT id, password_hash, disabled_at FROM auth.users WHERE email = $1', [email],
    );
    const user = users[0];
    const digest = user?.password_hash ?? await (this.dummyHash ??= argon2.hash(randomBytes(32)));
    if (!await argon2.verify(digest, password) || !user || user.disabled_at) {
      throw new UnauthorizedException();
    }

    return this.db.transaction(async (manager) => {
      const active: { id: string }[] = await manager.query(
        'SELECT id FROM auth.users WHERE id = $1 AND disabled_at IS NULL AND password_hash = $2 FOR UPDATE',
        [user.id, digest],
      );
      if (!active[0]) throw new UnauthorizedException();
      const sid = randomUUID();
      const token = newToken(sid);
      const rows: { expires_at: Date }[] = await manager.query(
        `INSERT INTO auth.sessions (id, user_id, refresh_token_hash, expires_at, client_type)
         VALUES ($1, $2, $3, now() + ($4 * interval '1 day'), $5) RETURNING expires_at`,
        [sid, user.id, hash(token), sessionDays, clientType],
      );
      if (!rows[0]) throw new Error('Session insert returned no row');
      return this.issue({ sub: user.id, sid }, token, rows[0].expires_at, key);
    });
  }

  async refresh(token: string) {
    const key = this.signingKey();
    const presentedHash = hash(token);
    const result = await this.db.transaction(async (manager) => {
      const rows: SessionRow[] = await manager.query(
        `SELECT s.*, u.disabled_at FROM auth.sessions s JOIN auth.users u ON u.id = s.user_id
         WHERE s.id = $1 FOR UPDATE OF s`, [token.slice(0, 36)],
      );
      const row = rows[0];
      if (!row || row.revoked_at || row.disabled_at || row.expires_at.getTime() <= Date.now()) return null;

      if (row.refresh_token_hash !== presentedHash) {
        const consumed: unknown[] = await manager.query(
          'SELECT 1 FROM auth.consumed_refresh_tokens WHERE session_id = $1 AND token_hash = $2',
          [row.id, presentedHash],
        );
        if (consumed.length) {
          await manager.query('UPDATE auth.sessions SET revoked_at = clock_timestamp() WHERE id = $1', [row.id]);
        }
        // Return before throwing so a confirmed replay commits its revocation.
        return null;
      }

      const next = newToken(row.id);
      await manager.query('INSERT INTO auth.consumed_refresh_tokens (token_hash, session_id) VALUES ($1, $2)',
        [presentedHash, row.id]);
      await manager.query('UPDATE auth.sessions SET refresh_token_hash = $2 WHERE id = $1', [row.id, hash(next)]);
      return this.issue({ sub: row.user_id, sid: row.id }, next, row.expires_at, key);
    });
    if (!result) throw new UnauthorizedException();
    return result;
  }

  async isActive({ sub, sid }: SessionPrincipal): Promise<boolean> {
    const rows: unknown[] = await this.db.query(
      `SELECT 1 FROM auth.sessions s JOIN auth.users u ON u.id = s.user_id
       WHERE s.id = $1 AND s.user_id = $2 AND s.revoked_at IS NULL
       AND s.expires_at > now() AND u.disabled_at IS NULL`, [sid, sub],
    );
    return rows.length > 0;
  }

  async listActive({ sub, sid }: SessionPrincipal, limit: number, offset: number): Promise<ActiveSessionPageDto> {
    const rows: (Omit<ActiveSessionDto, 'createdAt' | 'lastRefreshedAt' | 'expiresAt'> &
      { createdAt: Date; lastRefreshedAt: Date; expiresAt: Date })[] = await this.db.query(
      `SELECT id, client_type AS "clientType", created_at AS "createdAt",
         updated_at AS "lastRefreshedAt", expires_at AS "expiresAt", (id = $2) AS current
       FROM auth.sessions WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now()
       ORDER BY (id = $2) DESC, created_at DESC, id LIMIT $3 OFFSET $4`, [sub, sid, limit + 1, offset],
    );
    return {
      items: rows.slice(0, limit).map((row) => ({
        ...row, createdAt: row.createdAt.toISOString(), lastRefreshedAt: row.lastRefreshedAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
      })),
      nextOffset: rows.length > limit ? offset + limit : undefined,
    };
  }

  async revokeOther({ sub, sid }: SessionPrincipal, id: string): Promise<void> {
    if (id === sid) throw new ConflictException('Use sign out for the current session');
    // Lock the account first, consistently with login, logout-all and password reset.
    await this.db.transaction(async (manager) => {
      await manager.query('SELECT id FROM auth.users WHERE id = $1 FOR UPDATE', [sub]);
      const active: unknown[] = await manager.query(
        `SELECT s.id FROM auth.sessions s JOIN auth.users u ON u.id = s.user_id
         WHERE s.id = $1 AND s.user_id = $2 AND s.revoked_at IS NULL AND s.expires_at > now()
         AND u.disabled_at IS NULL FOR UPDATE OF s`, [sid, sub],
      );
      if (!active.length) throw new UnauthorizedException();
      const rows: unknown[] = await manager.query(
        `WITH revoked AS (
           UPDATE auth.sessions SET revoked_at = coalesce(revoked_at, clock_timestamp())
           WHERE id = $1 AND user_id = $2 RETURNING id
         ) SELECT id FROM revoked`, [id, sub],
      );
      if (!rows.length) throw new NotFoundException();
    });
  }

  async logout(token: string): Promise<void> {
    await this.db.transaction(async (manager) => {
      const sid = token.slice(0, 36);
      const tokenHash = hash(token);
      await manager.query('SELECT id FROM auth.sessions WHERE id = $1 FOR UPDATE', [sid]);
      // A logout arriving after a concurrent rotation can still revoke that session.
      await manager.query(
        `UPDATE auth.sessions SET revoked_at = clock_timestamp()
         WHERE id = $1 AND revoked_at IS NULL AND (refresh_token_hash = $2 OR EXISTS
           (SELECT 1 FROM auth.consumed_refresh_tokens WHERE session_id = $1 AND token_hash = $2))`,
        [sid, tokenHash],
      );
    });
  }

  async logoutAll({ sub, sid }: SessionPrincipal): Promise<void> {
    await this.db.transaction(async (manager) => {
      await manager.query('SELECT id FROM auth.users WHERE id = $1 FOR UPDATE', [sub]);
      const rows: unknown[] = await manager.query(
        `SELECT 1 FROM auth.sessions WHERE id = $1 AND user_id = $2
         AND revoked_at IS NULL AND expires_at > now() FOR UPDATE`, [sid, sub],
      );
      if (!rows.length) throw new UnauthorizedException();
      await manager.query(
        'UPDATE auth.sessions SET revoked_at = clock_timestamp() WHERE user_id = $1 AND revoked_at IS NULL', [sub],
      );
    });
  }
}
