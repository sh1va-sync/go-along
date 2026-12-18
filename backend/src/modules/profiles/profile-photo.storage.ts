import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export abstract class ProfilePhotoStorage {
  abstract put(userId: string, jpeg: Buffer): Promise<void>;
  abstract get(userId: string, publicRead: boolean): Promise<Buffer | undefined>;
  abstract remove(userId: string): Promise<void>;
}

@Injectable()
export class DatabaseProfilePhotoStorage implements ProfilePhotoStorage {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async put(userId: string, jpeg: Buffer): Promise<void> {
    await this.db.query(
      `INSERT INTO core.profile_photos (user_id, jpeg) VALUES ($1, $2)
       ON CONFLICT (user_id) DO UPDATE SET jpeg = EXCLUDED.jpeg`, [userId, jpeg],
    );
  }

  async get(userId: string, publicRead: boolean): Promise<Buffer | undefined> {
    const rows: { jpeg: Buffer }[] = await this.db.query(
      `SELECT photo.jpeg FROM core.profile_photos photo
       JOIN auth.users u ON u.id = photo.user_id
       LEFT JOIN core.user_preferences pref ON pref.user_id = photo.user_id
       WHERE photo.user_id = $1 AND u.disabled_at IS NULL
         AND (NOT $2::boolean OR coalesce(pref.public_profile, true))`, [userId, publicRead],
    );
    return rows[0]?.jpeg;
  }

  async remove(userId: string): Promise<void> {
    await this.db.query('DELETE FROM core.profile_photos WHERE user_id = $1', [userId]);
  }
}
