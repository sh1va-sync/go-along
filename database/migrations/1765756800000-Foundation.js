const SCHEMAS = ['auth', 'core', 'mobility', 'communication', 'safety'];

class Foundation1765756800000 {
  name = 'Foundation1765756800000';

  async up(queryRunner) {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS postgis');
    for (const schema of SCHEMAS) {
      await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
    }
    // PostgreSQL 17 supplies gen_random_uuid() without pgcrypto. The first
    // argument to this trigger must be a row with an updated_at column.
    await queryRunner.query(`
      CREATE FUNCTION core.touch_updated_at() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        NEW.updated_at = now();
        RETURN NEW;
      END;
      $$
    `);
    await queryRunner.query(`
      DO $$
      DECLARE schema_name text;
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'goalong_runtime') THEN
          FOREACH schema_name IN ARRAY ARRAY['auth','core','mobility','communication','safety'] LOOP
            EXECUTE format('GRANT USAGE ON SCHEMA %I TO goalong_runtime', schema_name);
            EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO goalong_runtime', schema_name);
            EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT USAGE, SELECT ON SEQUENCES TO goalong_runtime', schema_name);
          END LOOP;
        END IF;
      END;
      $$
    `);
  }

  async down() {
    throw new Error('Foundation rollback requires a reviewed, data-preserving plan.');
  }
}

module.exports = { Foundation1765756800000 };
