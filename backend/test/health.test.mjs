import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import typeorm from 'typeorm';
import environment from '../dist/config/environment.js';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('HTTP integration tests require an isolated goalong_test_ database');
}
process.env.DB_NAME = database;

const { DataSource } = typeorm;
const { validateEnvironment } = environment;

let app;
let http;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.THROTTLE_LIMIT = '15';
  const backend = await import('../dist/main.js');
  const { createApp } = backend.default;
  app = await createApp();
  await app.init();
  http = supertest(app.getHttpServer());
});

after(async () => {
  await app?.close();
});

test('configuration rejects a missing password without echoing input', () => {
  assert.throws(
    () => validateEnvironment({ DB_PASSWORD: 'private-value' }),
    (error) => error instanceof Error
      && error.message.includes('DB_HOST')
      && !error.message.includes('private-value'),
  );
});

test('liveness responds with Helmet headers', async () => {
  const response = await http.get('/api/v1/health').expect(200);
  assert.deepEqual(response.body, { status: 'ok' });
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
});

test('readiness checks the real PostgreSQL and PostGIS connection', async () => {
  const response = await http.get('/api/v1/health/ready').expect(200);
  assert.deepEqual(response.body, {
    status: 'ok',
    database: 'up',
    postgis: 'enabled',
  });
});

test('readiness failure returns a safe 503 envelope', async () => {
  const dataSource = app.get(DataSource);
  const query = dataSource.query;
  dataSource.query = async () => { throw new Error('private database detail'); };
  try {
    const response = await http.get('/api/v1/health/ready').expect(503);
    assert.equal(response.body.code, 'NOT_READY');
    assert.equal(response.body.message, 'Service unavailable');
    assert.ok(!JSON.stringify(response.body).includes('private database detail'));
  } finally {
    dataSource.query = query;
  }
});

test('unknown routes use the structured error envelope', async () => {
  const response = await http.get('/api/v1/unknown').expect(404);
  assert.equal(response.body.code, 'NOT_FOUND');
  assert.equal(response.body.statusCode, 404);
  assert.equal(response.body.path, '/api/v1/unknown');
});

test('CORS allows only configured origins', async () => {
  const allowed = await http.options('/api/v1/health')
    .set('Origin', 'http://localhost:8081')
    .set('Access-Control-Request-Method', 'GET');
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:8081');

  const denied = await http.options('/api/v1/health')
    .set('Origin', 'https://untrusted.example')
    .set('Access-Control-Request-Method', 'GET');
  assert.equal(denied.headers['access-control-allow-origin'], undefined);
});

test('Swagger describes the versioned health endpoints', async () => {
  const response = await http.get('/api/docs-json').expect(200);
  assert.ok(response.body.paths['/api/v1/health']);
  assert.ok(response.body.paths['/api/v1/health/ready']);
});

test('global throttling limits repeated requests', async () => {
  let limited = false;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await http.get('/api/v1/health');
    if (response.status === 429) {
      assert.equal(response.body.code, 'RATE_LIMITED');
      limited = true;
      break;
    }
  }
  assert.equal(limited, true);
});
