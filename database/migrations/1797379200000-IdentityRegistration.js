class IdentityRegistration1797379200000 {
  name = 'IdentityRegistration1797379200000';

  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE auth.users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email text NOT NULL,
        password_hash text NOT NULL,
        email_verified_at timestamptz,
        disabled_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT users_email_unique UNIQUE (email),
        CONSTRAINT users_email_canonical CHECK (
          email = lower(btrim(email)) AND length(email) BETWEEN 3 AND 254 AND email ~ '^[!-~]+$'
        ),
        CONSTRAINT users_password_hash_present CHECK (length(password_hash) >= 32),
        CONSTRAINT users_email_verified_after_creation CHECK (email_verified_at IS NULL OR email_verified_at >= created_at),
        CONSTRAINT users_disabled_after_creation CHECK (disabled_at IS NULL OR disabled_at >= created_at)
      )
    `);
    await queryRunner.query('CREATE TRIGGER users_touch BEFORE UPDATE ON auth.users FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at()');

    await queryRunner.query(`
      CREATE TABLE auth.sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        token_family_id uuid NOT NULL DEFAULT gen_random_uuid(),
        refresh_token_hash text NOT NULL,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT sessions_refresh_hash_unique UNIQUE (refresh_token_hash),
        CONSTRAINT sessions_refresh_hash_shape CHECK (refresh_token_hash ~ '^[0-9a-f]{64}$'),
        CONSTRAINT sessions_expiry_after_creation CHECK (expires_at > created_at),
        CONSTRAINT sessions_revoked_after_creation CHECK (revoked_at IS NULL OR revoked_at >= created_at)
      )
    `);
    await queryRunner.query('CREATE INDEX sessions_user_expiry_idx ON auth.sessions (user_id, expires_at)');
    await queryRunner.query('CREATE INDEX sessions_family_idx ON auth.sessions (token_family_id)');
    await queryRunner.query('CREATE TRIGGER sessions_touch BEFORE UPDATE ON auth.sessions FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at()');

    await queryRunner.query(`
      CREATE TABLE auth.verification_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        purpose text NOT NULL,
        token_hash text NOT NULL,
        expires_at timestamptz NOT NULL,
        used_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT verification_purpose_valid CHECK (purpose IN ('email_verification', 'password_reset')),
        CONSTRAINT verification_token_hash_unique UNIQUE (token_hash),
        CONSTRAINT verification_token_hash_shape CHECK (token_hash ~ '^[0-9a-f]{64}$'),
        CONSTRAINT verification_expiry_after_creation CHECK (expires_at > created_at),
        CONSTRAINT verification_used_after_creation CHECK (used_at IS NULL OR used_at >= created_at)
      )
    `);
    await queryRunner.query('CREATE INDEX verification_user_purpose_expiry_idx ON auth.verification_tokens (user_id, purpose, expires_at)');

    await queryRunner.query(`
      CREATE TABLE core.user_profiles (
        user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        full_name text NOT NULL,
        photo_url text,
        phone text,
        biography text,
        home_city text,
        preferred_language text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT profiles_full_name_length CHECK (length(full_name) BETWEEN 2 AND 100),
        CONSTRAINT profiles_biography_length CHECK (biography IS NULL OR length(biography) <= 500),
        CONSTRAINT profiles_phone_length CHECK (phone IS NULL OR length(phone) BETWEEN 7 AND 25)
      )
    `);
    await queryRunner.query('CREATE TRIGGER user_profiles_touch BEFORE UPDATE ON core.user_profiles FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at()');
  }

  async down() {
    throw new Error('Identity rollback requires a reviewed, data-preserving plan.');
  }
}

module.exports = { IdentityRegistration1797379200000 };
