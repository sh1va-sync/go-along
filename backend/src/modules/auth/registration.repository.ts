import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

interface CreatedUserRow {
  id: string;
  email: string;
  created_at: Date;
}

export interface RegisteredUser {
  id: string;
  email: string;
  fullName: string;
  createdAt: Date;
}

@Injectable()
export class RegistrationRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async create(email: string, passwordHash: string, fullName: string): Promise<RegisteredUser> {
    return this.dataSource.transaction(async (manager) => {
      const rows: CreatedUserRow[] = await manager.query(
        'INSERT INTO auth.users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
        [email, passwordHash],
      );
      const user = rows[0];
      if (!user) throw new Error('User insert returned no row');
      await manager.query(
        'INSERT INTO core.user_profiles (user_id, full_name) VALUES ($1, $2)',
        [user.id, fullName],
      );
      return { id: user.id, email: user.email, fullName, createdAt: user.created_at };
    });
  }
}
