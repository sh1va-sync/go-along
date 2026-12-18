class RecoveryTokens1797379202000 {
  name = 'RecoveryTokens1797379202000';

  async up(queryRunner) {
    await queryRunner.query(`
      ALTER TABLE auth.verification_tokens ADD COLUMN invalidated_at timestamptz;
      ALTER TABLE auth.verification_tokens ADD CONSTRAINT verification_invalidation_valid
        CHECK (invalidated_at IS NULL OR (invalidated_at >= created_at AND used_at IS NULL));
      -- Keep legacy rows for audit while retiring any unused credentials issued before this flow.
      UPDATE auth.verification_tokens SET invalidated_at = greatest(clock_timestamp(), created_at) WHERE used_at IS NULL;
      CREATE UNIQUE INDEX verification_one_active
        ON auth.verification_tokens (user_id, purpose)
        WHERE used_at IS NULL AND invalidated_at IS NULL;
      CREATE INDEX verification_user_purpose_created_idx
        ON auth.verification_tokens (user_id, purpose, created_at DESC);
    `);
  }

  async down() {
    throw new Error('Recovery rollback requires a reviewed token retirement plan.');
  }
}

module.exports = { RecoveryTokens1797379202000 };
