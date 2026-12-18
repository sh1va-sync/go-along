import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import supertest from 'supertest';
import typeorm from 'typeorm';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) {
  throw new Error('Registration tests require an isolated goalong_test_ database');
}
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.THROTTLE_LIMIT = '50';

let app;
let http;
let dataSource;
let registrationRepository;

before(async () => {
  const backend = await import('../dist/main.js');
  app = await backend.default.createApp();
  await app.init();
  dataSource = app.get(typeorm.DataSource);
  const repositoryModule = await import('../dist/modules/auth/registration.repository.js');
  registrationRepository = app.get(repositoryModule.RegistrationRepository);
  const actualDatabase = await dataSource.query('SELECT current_database() AS name');
  assert.equal(actualDatabase[0].name, database);
  http = supertest(app.getHttpServer());
});

after(async () => {
  await app?.close();
});

test('registration normalizes email, hashes password, and creates an unverified profile', async () => {
  const email = `Rider-${randomUUID()}@Example.COM`;
  const password = 'isolated-test-password-123';
  const response = await http.post('/api/v1/auth/register')
    .send({ email: `  ${email}  `, password, fullName: '  Asha   Rao  ' })
    .expect(201);
  const expectedEmail = email.toLowerCase();
  assert.deepEqual(Object.keys(response.body).sort(), ['createdAt', 'email', 'emailVerified', 'fullName', 'id']);
  assert.equal(response.body.email, expectedEmail);
  assert.equal(response.body.fullName, 'Asha Rao');
  assert.equal(response.body.emailVerified, false);
  assert.match(response.body.id, /^[0-9a-f-]{36}$/);
  assert.ok(!JSON.stringify(response.body).includes(password));

  const users = await dataSource.query('SELECT password_hash, email_verified_at FROM auth.users WHERE id = $1', [response.body.id]);
  assert.equal(users.length, 1);
  assert.match(users[0].password_hash, /^\$argon2id\$/);
  assert.notEqual(users[0].password_hash, password);
  assert.equal(await argon2.verify(users[0].password_hash, password), true);
  assert.equal(users[0].email_verified_at, null);
  const profiles = await dataSource.query('SELECT full_name FROM core.user_profiles WHERE user_id = $1', [response.body.id]);
  assert.deepEqual(profiles.map((row) => row.full_name), ['Asha Rao']);
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.sessions WHERE user_id = $1', [response.body.id]))[0].count, 0);
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.verification_tokens WHERE user_id = $1', [response.body.id]))[0].count, 0);

  const duplicate = await http.post('/api/v1/auth/register')
    .send({ email: expectedEmail.toUpperCase(), password, fullName: 'Other Name' })
    .expect(409);
  assert.equal(duplicate.body.code, 'CONFLICT');
  assert.ok(!JSON.stringify(duplicate.body).includes(password));
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.users WHERE email = $1', [expectedEmail]))[0].count, 1);
});

test('invalid and extra input is rejected before persistence', async () => {
  const email = `invalid-${randomUUID()}@example.com`;
  const cases = [
    { email, password: 'short', fullName: 'Asha Rao' },
    { email: 'not-an-email', password: 'isolated-test-password-123', fullName: 'Asha Rao' },
    { email, password: 'isolated-test-password-123', fullName: 'Asha Rao', emailVerified: true },
  ];
  for (const body of cases) {
    const response = await http.post('/api/v1/auth/register').send(body).expect(400);
    assert.equal(response.body.code, 'BAD_REQUEST');
    assert.ok(!JSON.stringify(response.body).includes(body.password));
  }
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.users WHERE email = $1', [email]))[0].count, 0);
});

test('simultaneous registration of one normalized email creates only one account', async () => {
  const email = `race-${randomUUID()}@example.com`;
  const requests = [email.toUpperCase(), `  ${email}  `].map((candidate) =>
    http.post('/api/v1/auth/register').send({
      email: candidate,
      password: 'isolated-test-password-123',
      fullName: 'Asha Rao',
    }),
  );
  const responses = await Promise.all(requests);
  assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.users WHERE email = $1', [email]))[0].count, 1);
});

test('a failed profile insert rolls back its user insert', async () => {
  const email = `rollback-${randomUUID()}@example.com`;
  const hash = await argon2.hash('isolated-test-password-123', { type: argon2.argon2id });
  await assert.rejects(registrationRepository.create(email, hash, 'X'), (error) => error?.driverError?.code === '23514');
  assert.equal((await dataSource.query('SELECT count(*)::int AS count FROM auth.users WHERE email = $1', [email]))[0].count, 0);
});

test('registration limits repeated attempts', async () => {
  let limited = false;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await http.post('/api/v1/auth/register').send({ email: 'invalid' });
    if (response.status === 429) {
      assert.equal(response.body.code, 'RATE_LIMITED');
      limited = true;
      break;
    }
  }
  assert.equal(limited, true);
});
