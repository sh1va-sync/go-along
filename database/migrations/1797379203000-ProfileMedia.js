class ProfileMedia1797379203000 {
  name = 'ProfileMedia1797379203000';

  async up(queryRunner) {
    await queryRunner.query(`
      ALTER TABLE core.user_profiles ADD COLUMN display_name text
        CHECK (display_name IS NULL OR char_length(btrim(display_name)) BETWEEN 1 AND 50);

      CREATE TABLE core.user_preferences (
        user_id uuid PRIMARY KEY REFERENCES core.user_profiles(user_id) ON DELETE CASCADE,
        public_profile boolean NOT NULL DEFAULT true,
        email_notifications boolean NOT NULL DEFAULT false,
        push_notifications boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE core.emergency_contacts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES core.user_profiles(user_id) ON DELETE CASCADE,
        name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
        phone text NOT NULL CHECK (phone ~ '^[+][1-9][0-9]{6,14}$'),
        relationship text NOT NULL CHECK (char_length(btrim(relationship)) BETWEEN 1 AND 50),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX emergency_contacts_user_idx ON core.emergency_contacts (user_id, created_at, id);

      CREATE TABLE core.profile_photos (
        user_id uuid PRIMARY KEY REFERENCES core.user_profiles(user_id) ON DELETE CASCADE,
        jpeg bytea NOT NULL CHECK (octet_length(jpeg) BETWEEN 1 AND 524288),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TRIGGER preferences_touch BEFORE UPDATE ON core.user_preferences
        FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at();
      CREATE TRIGGER emergency_contacts_touch BEFORE UPDATE ON core.emergency_contacts
        FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at();
      CREATE TRIGGER profile_photos_touch BEFORE UPDATE ON core.profile_photos
        FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at();
    `);
  }

  async down() {
    throw new Error('Profile rollback requires a reviewed data preservation plan.');
  }
}

module.exports = { ProfileMedia1797379203000 };
