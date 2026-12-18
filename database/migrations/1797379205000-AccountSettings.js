class AccountSettings1797379205000 {
  name = 'AccountSettings1797379205000';

  async up(queryRunner) {
    await queryRunner.query(`
      ALTER TABLE auth.sessions ADD COLUMN client_type text NOT NULL DEFAULT 'unknown'
        CHECK (client_type IN ('unknown', 'web', 'native'));
      CREATE INDEX sessions_active_owner_idx ON auth.sessions (user_id, created_at DESC, id)
        WHERE revoked_at IS NULL;

      CREATE TABLE auth.account_deletion_requests (
        user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        cancelled_at timestamptz,
        CHECK (cancelled_at IS NULL OR cancelled_at >= requested_at)
      );
      CREATE INDEX account_deletion_pending_idx ON auth.account_deletion_requests (requested_at, user_id)
        WHERE cancelled_at IS NULL;
    `);
  }

  async down() {
    throw new Error('Account settings rollback requires a reviewed retention and session compatibility plan.');
  }
}

module.exports = { AccountSettings1797379205000 };
