import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import supertest from 'supertest';
import sharp from 'sharp';
import typeorm from 'typeorm';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) throw new Error('Profile tests require an isolated goalong_test_ database');
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.AUTH_JWT_SECRET = randomBytes(32).toString('hex');
process.env.THROTTLE_LIMIT = '100';
const me = '/api/v1/users/me';
const auth = '/api/v1/auth';
const password = 'isolated-test-password';
let app;
let http;

before(async () => {
  const { default: backend } = await import('../dist/main.js');
  app = await backend.createApp();
  await app.init();
  const [target] = await app.get(typeorm.DataSource).query('SELECT current_database() AS name');
  assert.equal(target.name, database);
  http = supertest(app.getHttpServer());
});

after(async () => { await app?.close(); });

async function account() {
  const email = `${randomUUID()}@example.com`;
  const { body } = await http.post(auth + '/register').send({ email, password, fullName: 'Asha Test' }).expect(201);
  const login = await http.post(auth + '/login').send({ email, password }).expect(200);
  return { id: body.id, email, token: login.body.accessToken };
}

test('owner completes a private profile and public output contains only allowlisted fields', async () => {
  const user = await account();
  await http.get(me).expect(401);
  const initial = await http.get(me).auth(user.token, { type: 'bearer' }).expect(200);
  assert.equal(initial.body.profileComplete, false);
  assert.equal(initial.body.customDisplayName, null);
  assert.equal(initial.headers['cache-control'], 'no-store');
  await http.patch(me).auth(user.token, { type: 'bearer' }).send({ email: 'other@example.com' }).expect(400);
  await http.patch(me).auth(user.token, { type: 'bearer' }).send({ fullName: null }).expect(400);
  await http.patch(me).auth(user.token, { type: 'bearer' }).send({ phone: 'invalid' }).expect(400);
  const complete = await http.patch(me).auth(user.token, { type: 'bearer' })
    .send({ displayName: ' Asha ', phone: '+919876543210', homeCity: 'Hyderabad', preferredLanguage: 'en-IN', biography: 'Commutes daily' })
    .expect(200);
  assert.equal(complete.body.email, user.email);
  assert.equal(complete.body.profileComplete, true);
  assert.equal(complete.body.displayName, 'Asha');
  assert.equal(complete.body.customDisplayName, 'Asha');
  const publicData = await http.get(`/api/v1/users/${user.id}/profile`).expect(200);
  assert.deepEqual(Object.keys(publicData.body).sort(), [
    'biography', 'displayName', 'emailVerified', 'id', 'memberSince', 'photoUrl',
  ]);
  const cleared = await http.patch(me).auth(user.token, { type: 'bearer' })
    .send({ phone: null, displayName: null, fullName: 'Priya Test' }).expect(200);
  assert.equal(cleared.body.profileComplete, false);
  assert.equal(cleared.body.customDisplayName, null);
  assert.equal(cleared.body.displayName, 'Priya');
});

test('emergency contacts enforce ownership and the concurrent three-contact limit', async () => {
  const [owner, outsider] = await Promise.all([account(), account()]);
  const path = me + '/emergency-contacts';
  const contact = { name: 'Emergency Person', phone: '+919876543211', relationship: 'Family' };
  await http.get(path).expect(401);
  const first = await http.post(path).auth(owner.token, { type: 'bearer' }).send(contact).expect(201);
  const url = path + '/' + first.body.id;
  await http.put(url).auth(outsider.token, { type: 'bearer' }).send(contact).expect(404);
  await http.delete(url).auth(outsider.token, { type: 'bearer' }).expect(404);
  const outside = await http.get(path).auth(outsider.token, { type: 'bearer' }).expect(200);
  assert.deepEqual(outside.body, []);
  const concurrent = await Promise.all(Array.from({ length: 3 }, () =>
    http.post(path).auth(owner.token, { type: 'bearer' }).send(contact)));
  assert.deepEqual(concurrent.map(({ status }) => status).sort(), [201, 201, 409]);
  const changed = await http.put(url).auth(owner.token, { type: 'bearer' })
    .send({ ...contact, relationship: 'Friend' }).expect(200);
  assert.equal(changed.body.relationship, 'Friend');
  await http.delete(url).auth(owner.token, { type: 'bearer' }).expect(204);
  const listed = await http.get(path).auth(owner.token, { type: 'bearer' }).expect(200);
  assert.equal(listed.body.length, 2);
});

test('photo validation rejects spoofing and large uploads and enforces privacy on reads', async () => {
  const user = await account();
  const photo = me + '/photo';
  const publicPhoto = `/api/v1/users/${user.id}/photo`;
  const publicProfile = `/api/v1/users/${user.id}/profile`;
  const input = await sharp({ create: { width: 640, height: 320, channels: 3, background: '#235707' } })
    .withMetadata().png().toBuffer();
  await http.put(photo).attach('photo', input, { filename: 'avatar.png', contentType: 'image/png' }).expect(401);
  await http.put(photo).auth(user.token, { type: 'bearer' })
    .attach('photo', input, { filename: 'avatar.jpg', contentType: 'image/jpeg' }).expect(400);
  const oversized = await http.put(photo).auth(user.token, { type: 'bearer' })
    .attach('photo', Buffer.alloc(5 * 1024 * 1024 + 1), { filename: 'large.png', contentType: 'image/png' }).expect(413);
  assert.equal(oversized.body.code, 'PAYLOAD_TOO_LARGE');
  await http.put(photo).auth(user.token, { type: 'bearer' })
    .attach('photo', input, { filename: 'avatar.png', contentType: 'image/png' }).expect(204);
  const getPhoto = (route) => http.get(route).buffer(true).parse((res, callback) => {
    const chunks = [];
    res.on('data', (chunk) => chunks.push(chunk));
    res.on('end', () => callback(null, Buffer.concat(chunks)));
    res.on('error', callback);
  });
  const visible = await getPhoto(publicPhoto).expect('Content-Type', /image\/jpeg/).expect(200);
  const metadata = await sharp(visible.body).metadata();
  assert.equal(metadata.width, 512);
  assert.equal(metadata.exif, undefined);
  assert.equal(metadata.icc, undefined);
  const details = await http.get(publicProfile).expect(200);
  assert.equal(details.body.photoUrl, publicPhoto);
  const update = await http.patch(me + '/preferences').auth(user.token, { type: 'bearer' })
    .send({ publicProfile: false, pushNotifications: true }).expect(200);
  assert.deepEqual(update.body, { publicProfile: false, pushNotifications: true, emailNotifications: false });
  await http.patch(me + '/preferences').auth(user.token, { type: 'bearer' }).send({ emailNotifications: true }).expect(200);
  const prefs = await http.get(me + '/preferences').auth(user.token, { type: 'bearer' }).expect(200);
  assert.deepEqual(prefs.body, { publicProfile: false, pushNotifications: true, emailNotifications: true });
  await http.get(publicPhoto).expect(404);
  await http.get(publicProfile).expect(404);
  await getPhoto(photo).auth(user.token, { type: 'bearer' }).expect(200);
  await http.delete(photo).auth(user.token, { type: 'bearer' }).expect(204);
  await http.get(photo).auth(user.token, { type: 'bearer' }).expect(404);
});
