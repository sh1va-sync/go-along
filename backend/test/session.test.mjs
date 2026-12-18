import assert from 'node:assert/strict';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { after, before, test } from 'node:test';
import request from 'supertest';
import typeorm from 'typeorm';
import { JwtService } from '@nestjs/jwt';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('Session tests require an isolated goalong_test_ database');
}
const key = randomBytes(32);
process.env.AUTH_JWT_SECRET = key.toString('hex');
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.THROTTLE_LIMIT = '100';

const password = 'isolated-session-password';
const origin = 'http://localhost:8081';
const base = '/api/v1/auth';
let app;
let http;
let db;

before(async () => {
  const { default: backend } = await import('../dist/main.js');
  app = await backend.createApp();
  await app.init();
  http = request(app.getHttpServer());
  db = app.get(typeorm.DataSource);
  const [actual] = await db.query('SELECT current_database() AS name');
  assert.equal(actual.name, database);
});

after(async () => { await app?.close(); });

async function account() {
  const email = `${randomUUID()}@example.com`;
  await http.post(base + '/register').send({ email, password, fullName: 'Session Tester' }).expect(201);
  return email;
}

async function login(email) {
  return (await http.post(base + '/login').send({ email, password }).expect(200)).body;
}

const refresh = (refreshToken) => http.post(base + '/refresh').send({ refreshToken });
const all = (accessToken) => http.post(base + '/logout-all').set('Authorization', 'Bearer ' + accessToken);
const web = (req) => req.set('Origin', origin).set('X-goAlong-CSRF', '1');

test('rotation keeps only hashes, and replay revokes the live session', async () => {
  const email = await account();
  await http.post(base + '/login').send({ email, password: 'incorrect' }).expect(401);
  const initial = await login(email);
  assert.equal(initial.expiresIn, 300);
  const sid = initial.refreshToken.slice(0, 36);
  const current = (await refresh(initial.refreshToken).expect(200)).body;
  assert.notEqual(current.refreshToken, initial.refreshToken);
  const digest = (token) => createHash('sha256').update(token).digest('hex');
  const [row] = await db.query('SELECT refresh_token_hash FROM auth.sessions WHERE id = $1', [sid]);
  assert.equal(row.refresh_token_hash, digest(current.refreshToken));
  const [spent] = await db.query('SELECT token_hash FROM auth.consumed_refresh_tokens WHERE session_id = $1', [sid]);
  assert.equal(spent.token_hash, digest(initial.refreshToken));
  await refresh(sid + '.' + randomBytes(32).toString('base64url')).expect(401);
  const next = (await refresh(current.refreshToken).expect(200)).body;
  await refresh(initial.refreshToken).expect(401);
  await refresh(next.refreshToken).expect(401);
  await all(next.accessToken).expect(401);
});

test('concurrent refresh has one winner and confirmed reuse revokes it', async () => {
  const initial = await login(await account());
  const responses = await Promise.all([refresh(initial.refreshToken), refresh(initial.refreshToken)]);
  assert.deepEqual(responses.map(({ status }) => status).sort(), [200, 401]);
  const winner = responses.find(({ status }) => status === 200);
  await refresh(winner.body.refreshToken).expect(401);
});

test('JWT expiry and session expiry deny access independently', async () => {
  const session = await login(await account());
  const { sub, sid } = new JwtService().decode(session.accessToken);
  const expired = new JwtService().sign({ sub, sid }, {
    secret: key, issuer: 'goalong-api', audience: 'goalong-client', expiresIn: -1,
  });
  await all(expired).expect(401);
  const forged = new JwtService().sign({ sub, sid }, {
    secret: randomBytes(32), issuer: 'goalong-api', audience: 'goalong-client', expiresIn: 300,
  });
  await all(forged).expect(401);
  await db.query('UPDATE auth.sessions SET created_at = now() - interval \'2 days\', expires_at = now() - interval \'1 day\' WHERE id = $1', [sid]);
  await refresh(session.refreshToken).expect(401);
  await all(session.accessToken).expect(401);
});

test('logout revokes one session and logout-all revokes the remaining sessions', async () => {
  const email = await account();
  const first = await login(email);
  const second = await login(email);
  const third = await login(email);
  await http.post(base + '/logout').send({ refreshToken: first.refreshToken }).expect(204);
  await all(first.accessToken).expect(401);
  await all(second.accessToken).expect(204);
  await refresh(second.refreshToken).expect(401);
  await refresh(third.refreshToken).expect(401);
});

test('web cookie transport rejects missing CSRF header, untrusted origin and body credentials', async () => {
  const email = await account();
  await http.post(base + '/login').set('Origin', origin).send({ email, password }).expect(403);
  const loginResponse = await web(http.post(base + '/login')).send({ email, password }).expect(200);
  assert.equal(loginResponse.headers['access-control-allow-origin'], origin);
  assert.equal(loginResponse.headers['access-control-allow-credentials'], 'true');
  assert.equal(loginResponse.headers['cache-control'], 'no-store');
  assert.equal(loginResponse.body.refreshToken, undefined);
  const [cookie] = loginResponse.headers['set-cookie'];
  for (const attribute of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api/v1/auth']) {
    assert.ok(cookie.includes(attribute));
  }
  const pair = cookie.split(';')[0];
  await http.post(base + '/refresh').set('Cookie', pair).send({}).expect(403);
  await http.post(base + '/refresh').set('Origin', 'https://untrusted.example')
    .set('X-goAlong-CSRF', '1').set('Cookie', pair).send({}).expect(403);
  await web(http.post(base + '/refresh')).set('Cookie', pair)
    .send({ refreshToken: pair.slice(pair.indexOf('=') + 1) }).expect(400);
  const changed = await web(http.post(base + '/refresh')).set('Cookie', pair).send({}).expect(200);
  assert.equal(changed.body.refreshToken, undefined);
  const next = changed.headers['set-cookie'][0].split(';')[0];
  const loggedOut = await web(http.post(base + '/logout')).set('Cookie', next).send({}).expect(204);
  assert.match(loggedOut.headers['set-cookie'][0], /Expires=Thu, 01 Jan 1970/);
  await all(changed.body.accessToken).expect(401);
});
