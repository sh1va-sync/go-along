import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import supertest from 'supertest';
import typeorm from 'typeorm';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) throw new Error('Settings tests require an isolated goalong_test_ database');
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.AUTH_JWT_SECRET = randomBytes(32).toString('hex');
process.env.THROTTLE_LIMIT = '100';
const base = '/api/v1/auth';
const me = '/api/v1/users/me';
const password = 'isolated-account-settings-password';
const authorize = (request, token) => request.auth(token, { type: 'bearer' });
let app;
let http;
let db;

before(async () => {
  const { default: backend } = await import('../dist/main.js');
  app = await backend.createApp();
  await app.init();
  db = app.get(typeorm.DataSource);
  const [actual] = await db.query('SELECT current_database() AS name');
  assert.equal(actual.name, database);
  http = supertest(app.getHttpServer());
});
after(async () => { await app?.close(); });

async function account() {
  const email = randomUUID() + '@example.com';
  const { body } = await http.post(base + '/register').send({ email, password, fullName: 'Settings Fixture' }).expect(201);
  const session = await login(email);
  return { id: body.id, email, ...session };
}
async function login(email) {
  return (await http.post(base + '/login').send({ email, password }).expect(200)).body;
}

test('active session list is private and revocation invalidates the selected session only', async () => {
  const owner = await account();
  const other = await login(owner.email);
  const stranger = await account();
  const web = await http.post(base + '/login').set('Origin', 'http://localhost:8081').set('X-goAlong-CSRF', '1')
    .send({ email: owner.email, password }).expect(200);
  const sid = owner.refreshToken.slice(0, 36);
  const otherId = other.refreshToken.slice(0, 36);
  const list = base + '/sessions';
  await http.get(list).expect(401);
  await authorize(http.get(list + '?offset=-1'), owner.accessToken).expect(400);
  const result = await authorize(http.get(list + '?limit=1'), owner.accessToken).expect('Cache-Control', 'no-store').expect(200);
  assert.equal(result.body.nextOffset, 1);
  assert.equal(result.body.items[0].id, sid);
  assert.equal(result.body.items[0].current, true);
  assert.deepEqual(Object.keys(result.body.items[0]).sort(), [
    'clientType', 'createdAt', 'current', 'expiresAt', 'id', 'lastRefreshedAt',
  ]);
  const initial = await authorize(http.get(list), owner.accessToken).expect(200);
  assert.equal(initial.body.items.length, 3);
  assert.ok(initial.body.items.some((session) => session.clientType === 'web'));
  assert.equal(initial.body.items.filter((session) => session.clientType === 'native').length, 2);
  await authorize(http.delete(list + '/' + otherId), stranger.accessToken).expect(404);
  await authorize(http.delete(list + '/' + sid), owner.accessToken).expect(409);
  await authorize(http.delete(list + '/' + otherId), owner.accessToken).expect(204);
  await authorize(http.delete(list + '/' + otherId), owner.accessToken).expect(204);
  await authorize(http.get(me), other.accessToken).expect(401);
  await http.post(base + '/refresh').send({ refreshToken: other.refreshToken }).expect(401);
  await authorize(http.get(me), owner.accessToken).expect(200);
  await authorize(http.get(me), web.body.accessToken).expect(200);
  const remaining = await authorize(http.get(list), owner.accessToken).expect(200);
  assert.equal(remaining.body.items.length, 2);
});

test('deletion requests are owner-only, password-confirmed, retry-safe and cancellable without deleting data', async () => {
  const owner = await account();
  const stranger = await account();
  const path = me + '/deletion-request';
  await http.get(path).expect(401);
  const initial = await authorize(http.get(path), owner.accessToken).expect(200);
  assert.deepEqual(initial.body, { status: 'none', requestedAt: null, cancelledAt: null });
  await authorize(http.post(path), owner.accessToken).send({ password: 'wrong-password' }).expect(403);
  await authorize(http.post(path), owner.accessToken).send({ password, userId: stranger.id }).expect(400);
  const [first, retry] = await Promise.all(Array.from({ length: 2 }, () =>
    authorize(http.post(path), owner.accessToken).send({ password }).expect(200)));
  assert.equal(first.body.status, 'pending');
  assert.equal(first.body.cancelledAt, null);
  assert.deepEqual(first.body, retry.body);
  const independent = await authorize(http.get(path), stranger.accessToken).expect(200);
  assert.equal(independent.body.status, 'none');
  await authorize(http.delete(path), stranger.accessToken).expect(200);
  await authorize(http.get(me), owner.accessToken).expect(200);
  assert.equal((await authorize(http.get(path), owner.accessToken).expect(200)).body.status, 'pending');
  const cancelled = await authorize(http.delete(path), owner.accessToken).expect(200);
  assert.equal(cancelled.body.status, 'cancelled');
  assert.ok(cancelled.body.cancelledAt);
  assert.deepEqual((await authorize(http.delete(path), owner.accessToken).expect(200)).body, cancelled.body);
  const again = await authorize(http.post(path), owner.accessToken).send({ password }).expect(200);
  assert.equal(again.body.status, 'pending');
  assert.equal(again.body.cancelledAt, null);
  assert.ok(again.body.requestedAt >= first.body.requestedAt);
  const [row] = await db.query('SELECT count(*)::int AS count FROM auth.account_deletion_requests WHERE user_id = $1', [owner.id]);
  assert.equal(row.count, 1);
  await authorize(http.get(me), owner.accessToken).expect(200);
  await http.get('/api/v1/users/' + owner.id + '/profile').expect(200);
});
