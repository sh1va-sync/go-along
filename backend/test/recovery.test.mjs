import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { after, before, mock, test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import request from 'supertest';
import typeorm from 'typeorm';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('Recovery tests require an isolated goalong_test_ database');
}
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.AUTH_JWT_SECRET = randomBytes(32).toString('hex');
process.env.THROTTLE_LIMIT = '100';

const password = 'isolated-recovery-password';
const nextPassword = 'isolated-recovery-replacement';
const base = '/api/v1/auth';
const sent = [];
let app;
let http;
let db;

before(async () => {
  const { default: backend } = await import('../dist/main.js');
  const { RecoveryMail } = await import('../dist/modules/auth/recovery-mail.js');
  app = await backend.createApp();
  await app.init();
  db = app.get(typeorm.DataSource);
  const [actual] = await db.query('SELECT current_database() AS name');
  assert.equal(actual.name, database);
  const mail = app.get(RecoveryMail);
  assert.equal(mail.isConfigured(), false);
  http = request(app.getHttpServer());
  const address = 'unconfigured@example.com';
  await http.post(base + '/forgot-password').send({ email: address }).expect(503);
  mock.method(mail, 'isConfigured', () => true);
  mock.method(mail, 'send', async (email, purpose, token) => {
    sent.push({ email, purpose, token });
  });
});

after(async () => { await app?.close(); mock.restoreAll(); });

async function account() {
  const email = `${randomUUID()}@example.com`;
  const response = await http.post(base + '/register').send({ email, password, fullName: 'Recovery Tester' }).expect(201);
  assert.equal(response.body.emailVerified, false);
  assert.equal(response.body.token, undefined);
  return { email, id: response.body.id };
}

async function delivery(email, purpose, index = 0) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const found = sent.filter((entry) => entry.email === email && entry.purpose === purpose)[index];
    if (found) return found.token;
    await wait(20);
  }
  assert.fail('Expected mail adapter call');
}

const hash = (value) => createHash('sha256').update(value).digest('hex');
const verify = (token) => http.post(base + '/verify-email').send({ token });
const reset = (token) => http.post(base + '/reset-password').send({ token, password: nextPassword });
const forgot = (email) => http.post(base + '/forgot-password').send({ email });
const resend = (email) => http.post(base + '/resend-verification').send({ email });

test('registration sends verification through the mail interface and stores only a hash', async () => {
  const { email, id } = await account();
  const token = await delivery(email, 'email_verification');
  const [row] = await db.query('SELECT token_hash FROM auth.verification_tokens WHERE user_id = $1', [id]);
  assert.ok(row.token_hash === hash(token), 'Only the token hash should be stored');
  await reset(token).expect(400);
  await verify(token).expect(204);
  await verify(token).expect(400);
  const [user] = await db.query('SELECT email_verified_at FROM auth.users WHERE id = $1', [id]);
  assert.ok(user.email_verified_at instanceof Date);
});

test('resend is generic for unknown addresses, enforces cooldown and replaces the previous code', async () => {
  const { email, id } = await account();
  const first = await delivery(email, 'email_verification');
  const unknown = `${randomUUID()}@example.com`;
  const [knownResponse, unknownResponse] = await Promise.all([resend(email).expect(202), resend(unknown).expect(202)]);
  assert.equal(knownResponse.text, unknownResponse.text);
  await wait(200);
  assert.equal(sent.filter((entry) => entry.email === email || entry.email === unknown).length, 1);
  await db.query("UPDATE auth.verification_tokens SET created_at = now() - interval '2 minutes' WHERE user_id = $1", [id]);
  await resend(email).expect(202);
  const next = await delivery(email, 'email_verification', 1);
  await verify(first).expect(400);
  await verify(next).expect(204);
  await resend(email).expect(202);
});

test('password reset rejects expired codes, consumes once, replaces password and revokes all sessions', async () => {
  const { email, id } = await account();
  await delivery(email, 'email_verification');
  const login = () => http.post(base + '/login').send({ email, password }).expect(200);
  const [first, second] = await Promise.all([login(), login()]);
  const unknown = await forgot(`${randomUUID()}@example.com`).expect(202);
  const known = await forgot(email).expect(202);
  assert.equal(known.text, unknown.text);
  const expired = await delivery(email, 'password_reset');
  await db.query(`UPDATE auth.verification_tokens SET created_at = now() - interval '2 hours', expires_at = now() - interval '1 hour'
    WHERE user_id = $1 AND purpose = 'password_reset'`, [id]);
  await reset(expired).expect(400);
  await forgot(email).expect(202);
  const token = await delivery(email, 'password_reset', 1);
  await verify(token).expect(400);
  const responses = await Promise.all([reset(token), reset(token)]);
  assert.deepEqual(responses.map(({ status }) => status).sort(), [204, 400]);
  for (const session of [first.body, second.body]) {
    await http.post(base + '/refresh').send({ refreshToken: session.refreshToken }).expect(401);
    await http.post(base + '/logout-all').set('Authorization', 'Bearer ' + session.accessToken).expect(401);
  }
  await http.post(base + '/login').send({ email, password }).expect(401);
  await http.post(base + '/login').send({ email, password: nextPassword }).expect(200);
});
