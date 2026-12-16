import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';

const database = process.env.GOALONG_TEST_DB;
const adminPassword = process.env.GOALONG_TEST_ADMIN_PASSWORD;
const port = Number(process.env.GOALONG_TEST_DB_PORT ?? '5433');
if (process.env.NODE_ENV !== 'test' || !/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('NODE_ENV=test and a goalong_test_ database name are required');
}
if (!/^[0-9a-f]{64}$/.test(adminPassword ?? '') || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('A generated 64-character admin password and valid test port are required');
}

const owner = 'goalong_admin';
const runtime = 'goalong_runtime';
const runtimePassword = randomBytes(32).toString('hex');
const databaseEnvPath = resolve('../database/.env.ci');
const backendEnvPath = resolve('.env.ci');
if (existsSync(databaseEnvPath) || existsSync(backendEnvPath)) {
  throw new Error('CI environment output already exists; no database change was made');
}
const client = new pg.Client({ host: '127.0.0.1', port, user: owner, password: adminPassword, database: 'postgres' });
await client.connect();
try {
  const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
  if (existing.rowCount !== 0) throw new Error('Test database already exists; choose a new name');
  const role = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [runtime]);
  if (role.rowCount !== 0) throw new Error('Runtime role already exists; use a fresh isolated cluster');
  await client.query(`CREATE ROLE ${runtime} LOGIN PASSWORD '${runtimePassword}' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION`);
  await client.query(`CREATE DATABASE ${database}`);
  await client.query(`GRANT CONNECT ON DATABASE ${database} TO ${runtime}`);
} finally {
  await client.end();
}

const dbEnv = `GOALONG_DB_NAME=${database}\nGOALONG_DB_USER=${owner}\nGOALONG_DB_PASSWORD=${adminPassword}\nGOALONG_DB_PORT=${port}\n`;
const backendEnv = `NODE_ENV=test\nPORT=3000\nHOST=127.0.0.1\nDB_HOST=127.0.0.1\nDB_PORT=${port}\nDB_NAME=${database}\nDB_USER=${runtime}\nDB_PASSWORD=${runtimePassword}\nCORS_ORIGINS=http://localhost:8081\nSWAGGER_ENABLED=true\nTHROTTLE_LIMIT=15\n`;
writeFileSync(databaseEnvPath, dbEnv, { flag: 'wx', mode: 0o600 });
writeFileSync(backendEnvPath, backendEnv, { flag: 'wx', mode: 0o600 });
console.log(`Created isolated ${database} and restricted runtime role; credentials written to ignored .env.ci files.`);
