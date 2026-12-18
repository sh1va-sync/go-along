import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import pg from 'pg';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('Set GOALONG_TEST_DB to an isolated goalong_test_ database');
}
const env = Object.fromEntries(readFileSync(resolve('../database/.env'), 'utf8').split(/\r?\n/).flatMap((line) => {
  const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
  return match ? [[match[1], match[2]]] : [];
}));

test('foundation and identity migrations enforce schemas, grants, and shared conventions', async () => {
  const client = new pg.Client({
    host: '127.0.0.1',
    port: Number(env.GOALONG_DB_PORT),
    user: env.GOALONG_DB_USER,
    password: env.GOALONG_DB_PASSWORD,
    database,
  });
  await client.connect();
  try {
    const schemas = await client.query("SELECT nspname FROM pg_namespace WHERE nspname IN ('auth','core','mobility','communication','safety') ORDER BY nspname");
    assert.deepEqual(schemas.rows.map((row) => row.nspname), ['auth', 'communication', 'core', 'mobility', 'safety']);
    assert.equal((await client.query("SELECT count(*)::int AS count FROM schema_migrations")).rows[0].count, 7);
    assert.equal((await client.query("SELECT to_regclass('auth.account_deletion_requests') IS NOT NULL AS present")).rows[0].present, true);
    const vehicleTables = await client.query(`
      SELECT table_schema || '.' || table_name AS name FROM information_schema.tables
      WHERE table_schema IN ('core', 'mobility') AND table_name IN ('vehicles', 'vehicle_photos', 'vehicle_ride_commitments')
      ORDER BY name
    `);
    assert.deepEqual(vehicleTables.rows.map(({ name }) => name), [
      'core.vehicle_photos', 'core.vehicles', 'mobility.vehicle_ride_commitments',
    ]);
    const profileTables = await client.query(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'core' AND tablename IN ('emergency_contacts', 'profile_photos', 'user_preferences') ORDER BY tablename",
    );
    assert.deepEqual(profileTables.rows.map((row) => row.tablename), ['emergency_contacts', 'profile_photos', 'user_preferences']);
    const activeIndex = await client.query(
      "SELECT 1 FROM pg_indexes WHERE schemaname = 'auth' AND indexname = 'verification_one_active'",
    );
    assert.equal(activeIndex.rowCount, 1);
    assert.equal((await client.query("SELECT has_table_privilege('goalong_runtime','auth.consumed_refresh_tokens','SELECT') AS allowed")).rows[0].allowed, true);
    assert.equal((await client.query("SELECT count(*)::int AS count FROM pg_extension WHERE extname = 'postgis'")).rows[0].count, 1);
    const grants = await client.query("SELECT has_schema_privilege('goalong_runtime','core','USAGE') AS can_use, has_schema_privilege('goalong_runtime','core','CREATE') AS can_create");
    assert.deepEqual(grants.rows[0], { can_use: true, can_create: false });
    const identityTables = await client.query("SELECT schemaname || '.' || tablename AS table_name FROM pg_tables WHERE (schemaname = 'auth' AND tablename IN ('users','sessions','verification_tokens')) OR (schemaname = 'core' AND tablename = 'user_profiles') ORDER BY table_name");
    assert.deepEqual(identityTables.rows.map((row) => row.table_name), ['auth.sessions', 'auth.users', 'auth.verification_tokens', 'core.user_profiles']);
    assert.equal((await client.query("SELECT has_table_privilege('goalong_runtime','auth.users','INSERT,SELECT') AS allowed")).rows[0].allowed, true);

    await client.query('BEGIN');
    try {
      await client.query(`CREATE TABLE core.foundation_probe (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        amount integer NOT NULL CHECK (amount >= 0),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
      await client.query('CREATE TRIGGER foundation_probe_touch BEFORE UPDATE ON core.foundation_probe FOR EACH ROW EXECUTE FUNCTION core.touch_updated_at()');
      const inserted = await client.query('INSERT INTO core.foundation_probe (amount, updated_at) VALUES ($1, $2) RETURNING id, created_at', [1, '2000-01-01T00:00:00Z']);
      assert.match(inserted.rows[0].id, /^[0-9a-f-]{36}$/);
      assert.ok(inserted.rows[0].created_at instanceof Date);
      const updated = await client.query('UPDATE core.foundation_probe SET amount = $1 RETURNING updated_at', [2]);
      assert.ok(updated.rows[0].updated_at.getUTCFullYear() > 2000);
      assert.equal((await client.query("SELECT has_table_privilege('goalong_runtime','core.foundation_probe','SELECT,INSERT,UPDATE,DELETE') AS allowed")).rows[0].allowed, true);
      await client.query('SAVEPOINT invalid_amount');
      await assert.rejects(client.query('INSERT INTO core.foundation_probe (amount) VALUES ($1)', [-1]), { code: '23514' });
      await client.query('ROLLBACK TO SAVEPOINT invalid_amount');
    } finally {
      await client.query('ROLLBACK');
    }
  } finally {
    await client.end();
  }
});
