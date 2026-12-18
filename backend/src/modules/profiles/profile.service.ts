import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import type {
  EmergencyContactDto, EmergencyContactInputDto, PreferencesDto, PrivateProfileDto,
  PublicProfileDto, UpdatePreferencesDto, UpdateProfileDto,
} from './profile.dto';

interface PublicRow {
  id: string;
  display_name: string;
  biography: string | null;
  created_at: Date;
  email_verified_at: Date | null;
  has_photo: boolean;
}

interface PrivateRow extends PublicRow {
  custom_display_name: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  home_city: string | null;
  preferred_language: string | null;
  public_profile: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
}

const publicColumns = `u.id, coalesce(p.display_name, split_part(btrim(p.full_name), ' ', 1)) AS display_name,
  p.biography, u.created_at, u.email_verified_at,
  EXISTS (SELECT 1 FROM core.profile_photos photo WHERE photo.user_id = p.user_id) AS has_photo`;
const profileFrom = `FROM core.user_profiles p JOIN auth.users u ON u.id = p.user_id
  LEFT JOIN core.user_preferences pref ON pref.user_id = p.user_id`;

function publicView(row: PublicRow, own: boolean): PublicProfileDto {
  return {
    id: row.id,
    displayName: row.display_name,
    biography: row.biography,
    memberSince: row.created_at.toISOString(),
    emailVerified: row.email_verified_at !== null,
    photoUrl: row.has_photo ? `/api/v1/users/${own ? 'me' : row.id}/photo` : null,
  };
}

@Injectable()
export class ProfileService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async publicProfile(userId: string): Promise<PublicProfileDto> {
    const [row]: PublicRow[] = await this.db.query(
      `SELECT ${publicColumns} ${profileFrom}
       WHERE p.user_id = $1 AND u.disabled_at IS NULL AND coalesce(pref.public_profile, true)`, [userId],
    );
    if (!row) throw new NotFoundException();
    return publicView(row, false);
  }

  async ownProfile(userId: string): Promise<PrivateProfileDto> {
    const [row]: PrivateRow[] = await this.db.query(
      `SELECT ${publicColumns}, p.display_name AS custom_display_name, p.full_name, u.email, p.phone, p.home_city, p.preferred_language,
       coalesce(pref.public_profile, true) AS public_profile,
       coalesce(pref.email_notifications, false) AS email_notifications,
       coalesce(pref.push_notifications, false) AS push_notifications
       ${profileFrom} WHERE p.user_id = $1 AND u.disabled_at IS NULL`, [userId],
    );
    if (!row) throw new NotFoundException();
    return {
      ...publicView(row, true),
      customDisplayName: row.custom_display_name,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      homeCity: row.home_city,
      preferredLanguage: row.preferred_language,
      profileComplete: Boolean(row.full_name.trim() && row.phone?.trim() &&
        row.home_city?.trim() && row.preferred_language?.trim()),
      preferences: {
        publicProfile: row.public_profile,
        emailNotifications: row.email_notifications,
        pushNotifications: row.push_notifications,
      },
    };
  }

  async updateProfile(userId: string, body: UpdateProfileDto): Promise<PrivateProfileDto> {
    const fields = {
      fullName: 'full_name', displayName: 'display_name', phone: 'phone',
      biography: 'biography', homeCity: 'home_city', preferredLanguage: 'preferred_language',
    } as const;
    const values: (string | null)[] = [userId];
    const changes: string[] = [];
    for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
      const value = body[key];
      if (value === undefined) continue;
      changes.push(`${fields[key]} = $${values.push(value)}`);
    }
    if (!changes.length) throw new BadRequestException('Supply at least one profile field');
    await this.db.query(`UPDATE core.user_profiles SET ${changes.join(', ')} WHERE user_id = $1`, values);
    return this.ownProfile(userId);
  }

  async updatePreferences(userId: string, body: UpdatePreferencesDto): Promise<PreferencesDto> {
    const { publicProfile, emailNotifications, pushNotifications } = body;
    if ([publicProfile, emailNotifications, pushNotifications].every((value) => value === undefined)) {
      throw new BadRequestException('Supply at least one preference');
    }
    const [row]: PreferencesDto[] = await this.db.query(
      `WITH saved AS (
         INSERT INTO core.user_preferences AS p (user_id, public_profile, email_notifications, push_notifications)
         VALUES ($1, coalesce($2, true), coalesce($3, false), coalesce($4, false))
         ON CONFLICT (user_id) DO UPDATE SET
           public_profile = coalesce($2, p.public_profile),
           email_notifications = coalesce($3, p.email_notifications),
           push_notifications = coalesce($4, p.push_notifications)
         RETURNING public_profile, email_notifications, push_notifications
       ) SELECT public_profile AS "publicProfile", email_notifications AS "emailNotifications",
                push_notifications AS "pushNotifications" FROM saved`, [userId, publicProfile, emailNotifications, pushNotifications],
    );
    if (!row) throw new NotFoundException();
    return row;
  }

  async contacts(userId: string): Promise<EmergencyContactDto[]> {
    return this.db.query(
      'SELECT id, name, phone, relationship FROM core.emergency_contacts WHERE user_id = $1 ORDER BY created_at, id',
      [userId],
    );
  }

  async addContact(userId: string, input: EmergencyContactInputDto): Promise<EmergencyContactDto> {
    return this.db.transaction(async (manager) => {
      const profile: unknown[] = await manager.query(
        'SELECT user_id FROM core.user_profiles WHERE user_id = $1 FOR UPDATE', [userId],
      );
      if (!profile.length) throw new NotFoundException();
      const [limit]: { count: number }[] = await manager.query(
        'SELECT count(*)::int AS count FROM core.emergency_contacts WHERE user_id = $1', [userId],
      );
      if (!limit || limit.count >= 3) throw new ConflictException('Emergency contact limit reached');
      const [row]: EmergencyContactDto[] = await manager.query(
        `INSERT INTO core.emergency_contacts (user_id, name, phone, relationship)
         VALUES ($1, $2, $3, $4) RETURNING id, name, phone, relationship`,
        [userId, input.name, input.phone, input.relationship],
      );
      if (!row) throw new Error('Contact insert returned no row');
      return row;
    });
  }

  async updateContact(userId: string, id: string, input: EmergencyContactInputDto): Promise<EmergencyContactDto> {
    const [row]: EmergencyContactDto[] = await this.db.query(
      `WITH updated AS (
         UPDATE core.emergency_contacts SET name = $3, phone = $4, relationship = $5
         WHERE user_id = $1 AND id = $2 RETURNING id, name, phone, relationship
       ) SELECT id, name, phone, relationship FROM updated`,
      [userId, id, input.name, input.phone, input.relationship],
    );
    if (!row) throw new NotFoundException();
    return row;
  }

  async deleteContact(userId: string, id: string): Promise<void> {
    const rows: unknown[] = await this.db.query(
      `WITH deleted AS (DELETE FROM core.emergency_contacts WHERE user_id = $1 AND id = $2 RETURNING id)
       SELECT id FROM deleted`, [userId, id],
    );
    if (!rows.length) throw new NotFoundException();
  }
}
