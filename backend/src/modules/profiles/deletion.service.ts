import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import argon2 from 'argon2';
import { DataSource, EntityManager } from 'typeorm';
import type { SessionPrincipal } from '../auth/session.service';
import type { DeletionStatusDto } from './deletion.dto';

interface DeletionRow { requested_at: Date; cancelled_at: Date | null }

function view(row?: DeletionRow): DeletionStatusDto {
  return {
    status: row ? row.cancelled_at ? 'cancelled' : 'pending' : 'none',
    requestedAt: row?.requested_at.toISOString() ?? null,
    cancelledAt: row?.cancelled_at?.toISOString() ?? null,
  };
}

@Injectable()
export class DeletionService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async status(owner: string, manager = this.db.manager): Promise<DeletionStatusDto> {
    const [row]: DeletionRow[] = await manager.query(
      'SELECT requested_at, cancelled_at FROM auth.account_deletion_requests WHERE user_id = $1', [owner],
    );
    return view(row);
  }

  private async lockAccount(manager: EntityManager, { sub, sid }: SessionPrincipal): Promise<string> {
    const [user]: { password_hash: string }[] = await manager.query(
      'SELECT password_hash FROM auth.users WHERE id = $1 AND disabled_at IS NULL FOR UPDATE', [sub],
    );
    if (!user) throw new UnauthorizedException();
    const sessions: unknown[] = await manager.query(
      `SELECT id FROM auth.sessions WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL
       AND expires_at > now() FOR UPDATE`, [sid, sub],
    );
    if (!sessions.length) throw new UnauthorizedException();
    return user.password_hash;
  }

  async request(principal: SessionPrincipal, password: string): Promise<DeletionStatusDto> {
    const [user]: { password_hash: string }[] = await this.db.query(
      'SELECT password_hash FROM auth.users WHERE id = $1 AND disabled_at IS NULL', [principal.sub],
    );
    if (!user || !await argon2.verify(user.password_hash, password)) throw new ForbiddenException('Password confirmation failed');
    return this.db.transaction(async (manager) => {
      if (await this.lockAccount(manager, principal) !== user.password_hash) {
        throw new ForbiddenException('Password confirmation failed');
      }
      const [row]: DeletionRow[] = await manager.query(
        `INSERT INTO auth.account_deletion_requests AS r (user_id) VALUES ($1)
         ON CONFLICT (user_id) DO UPDATE SET
           requested_at = CASE WHEN r.cancelled_at IS NULL THEN r.requested_at ELSE clock_timestamp() END,
           cancelled_at = NULL
         RETURNING requested_at, cancelled_at`, [principal.sub],
      );
      if (!row) throw new Error('Deletion request insert returned no row');
      return view(row);
    });
  }

  async cancel(principal: SessionPrincipal): Promise<DeletionStatusDto> {
    return this.db.transaction(async (manager) => {
      await this.lockAccount(manager, principal);
      await manager.query(
        `UPDATE auth.account_deletion_requests SET cancelled_at = clock_timestamp()
         WHERE user_id = $1 AND cancelled_at IS NULL`, [principal.sub],
      );
      return this.status(principal.sub, manager);
    });
  }
}
