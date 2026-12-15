import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { DataSource } = require('typeorm');

function argument(name) {
  const index = process.argv.indexOf(name);
  if (index < 0 || !process.argv[index + 1]) throw new Error(`Missing ${name}`);
  return process.argv[index + 1];
}

const command = argument('--command');
if (!['status', 'up'].includes(command)) throw new Error('Use --command status or up');
const database = argument('--database');
const envPath = resolve(argument('--env-file'));
const env = Object.fromEntries(readFileSync(envPath, 'utf8').split(/\r?\n/).flatMap((line) => {
  const match = /^([A-Z_]+)=(.*)$/.exec(line.trim());
  return match ? [[match[1], match[2]]] : [];
}));
if (!env.GOALONG_DB_NAME || !env.GOALONG_DB_USER || !env.GOALONG_DB_PASSWORD) {
  throw new Error('Database environment file is incomplete');
}
if (database !== env.GOALONG_DB_NAME && !/^goalong_test_[a-z0-9_]+$/.test(database)) {
  throw new Error('Target must match the configured goAlong database or a named goalong_test_ database');
}
const port = Number(env.GOALONG_DB_PORT ?? '5433');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid database port');

const source = new DataSource({
  type: 'postgres',
  host: '127.0.0.1',
  port,
  username: env.GOALONG_DB_USER,
  password: env.GOALONG_DB_PASSWORD,
  database,
  entities: [],
  migrations: [resolve(import.meta.dirname, '../../database/migrations/*.js')],
  migrationsTableName: 'schema_migrations',
  synchronize: false,
  migrationsRun: false,
  logging: false,
});

try {
  await source.initialize();
  if (command === 'up') {
    const applied = await source.runMigrations({ transaction: 'all' });
    console.log(`Applied ${applied.length} migration(s) to ${database}.`);
  }
  const all = source.migrations.map((migration) => migration.name);
  const runner = source.createQueryRunner();
  let completed;
  try {
    const rows = await runner.hasTable('schema_migrations')
      ? await runner.query('SELECT name FROM schema_migrations') : [];
    completed = new Set(rows.map((row) => row.name));
  } finally {
    await runner.release();
  }
  console.log(`Migration status for ${database}: ${completed.size}/${all.length} applied; pending: ${all.filter((name) => !completed.has(name)).join(', ') || 'none'}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Migration failed');
  process.exitCode = 1;
} finally {
  if (source.isInitialized) await source.destroy();
}
