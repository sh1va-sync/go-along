class RefreshRotation1797379201000 {
  name = 'RefreshRotation1797379201000';

  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE auth.consumed_refresh_tokens (
        token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
        session_id uuid NOT NULL REFERENCES auth.sessions(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX consumed_refresh_session_idx ON auth.consumed_refresh_tokens (session_id);
    `);
  }

  async down() {
    throw new Error('Removing rotation history requires a reviewed session revocation plan.');
  }
}

module.exports = { RefreshRotation1797379201000 };
