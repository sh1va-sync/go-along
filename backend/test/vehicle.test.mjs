import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import sharp from 'sharp';
import supertest from 'supertest';
import typeorm from 'typeorm';

const database = process.env.GOALONG_TEST_DB;
if (!/^goalong_test_[a-z0-9_]+$/.test(database ?? '')) throw new Error('Vehicle tests require an isolated goalong_test_ database');
process.env.NODE_ENV = 'test';
process.env.DB_NAME = database;
process.env.AUTH_JWT_SECRET = randomBytes(32).toString('hex');
process.env.THROTTLE_LIMIT = '100';
const path = '/api/v1/vehicles';
const auth = '/api/v1/auth';
const password = 'isolated-test-password';
const input = {
  manufacturer: ' Tata ', model: 'Nexon', manufacturingYear: 2022, colour: 'Blue',
  registrationNumber: 'ts-09 ab1234', vehicleType: 'suv', passengerCapacity: 4, airConditioning: true,
};
let app;
let http;
let db;

before(async () => {
  const { default: backend } = await import('../dist/main.js');
  app = await backend.createApp();
  await app.init();
  db = app.get(typeorm.DataSource);
  const [target] = await db.query('SELECT current_database() AS name');
  assert.equal(target.name, database);
  http = supertest(app.getHttpServer());
});

after(async () => { await app?.close(); });

async function account() {
  const email = `${randomUUID()}@example.com`;
  const { body } = await http.post(auth + '/register').send({ email, password, fullName: 'Vehicle Test' }).expect(201);
  const { body: login } = await http.post(auth + '/login').send({ email, password }).expect(200);
  return { id: body.id, authorize: (request) => request.auth(login.accessToken, { type: 'bearer' }) };
}

test('CRUD validates fields, isolates owners, and maintains one default under concurrent writes', async () => {
  const [owner, stranger] = await Promise.all([account(), account()]);
  await http.get(path).expect(401);
  await owner.authorize(http.get(path + '?limit=0')).expect(400);
  for (const extra of [{ passengerCapacity: 9 }, { manufacturingYear: 9999 }, { verificationStatus: 'verified' }, { ownerId: stranger.id }]) {
    await owner.authorize(http.post(path)).send({ ...input, ...extra }).expect(400);
  }
  const created = await Promise.all([
    owner.authorize(http.post(path)).send(input).expect(201),
    owner.authorize(http.post(path)).send({ ...input, registrationNumber: 'TS09AB0900' }).expect(201),
  ]);
  assert.equal(created.filter(({ body }) => body.isDefault).length, 1);
  const [first, second] = created.map(({ body }) => body);
  assert.equal(first.registrationNumber, 'TS09AB1234');
  assert.equal(first.manufacturer, 'Tata');
  assert.equal(first.verificationStatus, 'unverified');
  const firstPath = path + '/' + first.id;
  const secondPath = path + '/' + second.id;
  const read = await owner.authorize(http.get(firstPath)).expect('Cache-Control', 'no-store').expect(200);
  assert.deepEqual(Object.keys(read.body).sort(), [
    'airConditioning', 'colour', 'id', 'isDefault', 'manufacturer', 'manufacturingYear', 'model',
    'passengerCapacity', 'photoUpdatedAt', 'registrationNumber', 'vehicleType', 'verificationStatus',
  ]);
  await owner.authorize(http.post(path)).send({ ...input, registrationNumber: 'TS 09 AB 1234' }).expect(409);
  await stranger.authorize(http.get(firstPath)).expect(404);
  await stranger.authorize(http.patch(firstPath)).send({ model: 'Other' }).expect(404);
  await stranger.authorize(http.put(firstPath + '/default')).expect(404);
  await stranger.authorize(http.delete(firstPath)).expect(404);
  await stranger.authorize(http.get(path)).expect(200, { items: [] });
  await owner.authorize(http.patch(firstPath)).send({ model: null }).expect(400);
  await owner.authorize(http.patch(firstPath)).send({}).expect(400);
  await owner.authorize(http.patch(firstPath)).send({ registrationNumber: second.registrationNumber }).expect(409);
  const update = await owner.authorize(http.patch(firstPath)).send({ passengerCapacity: 3, airConditioning: false }).expect(200);
  assert.equal(update.body.passengerCapacity, 3);
  assert.equal(update.body.airConditioning, false);
  await db.query("UPDATE core.vehicles SET verification_status = 'verified' WHERE id = $1", [first.id]);
  const identity = await owner.authorize(http.patch(firstPath)).send({ model: 'Punch' }).expect(200);
  assert.equal(identity.body.verificationStatus, 'unverified');
  const page = await owner.authorize(http.get(path + '?limit=1')).expect(200);
  assert.equal(page.body.nextOffset, 1);
  const next = await owner.authorize(http.get(path + '?limit=1&offset=1')).expect(200);
  assert.notEqual(page.body.items[0].id, next.body.items[0].id);
  await Promise.all([firstPath, secondPath].map((entry) => owner.authorize(http.put(entry + '/default')).expect(200)));
  const list = await owner.authorize(http.get(path)).expect(200);
  assert.equal(list.body.items.filter((vehicle) => vehicle.isDefault).length, 1);
  await owner.authorize(http.put(firstPath + '/default')).expect(200);
  await owner.authorize(http.delete(firstPath)).expect(204);
  await owner.authorize(http.get(firstPath)).expect(404);
  const promoted = await owner.authorize(http.get(secondPath)).expect(200);
  assert.equal(promoted.body.isDefault, true);
});

test('ride commitment enforces owner and capacity and protects the vehicle through deletion races', async () => {
  const [owner, stranger] = await Promise.all([account(), account()]);
  const { body: vehicle } = await owner.authorize(http.post(path)).send(input).expect(201);
  const vehiclePath = path + '/' + vehicle.id;
  const rideId = randomUUID();
  const commit = (driver, seats) => db.query(
    'INSERT INTO mobility.vehicle_ride_commitments (ride_id, vehicle_id, driver_id, offered_seats) VALUES ($1, $2, $3, $4)',
    [rideId, vehicle.id, driver, seats],
  );
  const invalid = (error) => error.driverError?.constraint === 'ride_vehicle_eligible';
  await assert.rejects(commit(stranger.id, 4), invalid);
  await assert.rejects(commit(owner.id, 5), invalid);
  await commit(owner.id, 4);
  await owner.authorize(http.delete(vehiclePath)).expect(409);
  await owner.authorize(http.patch(vehiclePath)).send({ passengerCapacity: 3 }).expect(409);
  await owner.authorize(http.patch(vehiclePath)).send({ passengerCapacity: 5 }).expect(200);
  await db.query('DELETE FROM mobility.vehicle_ride_commitments WHERE ride_id = $1', [rideId]);

  const [committed, removed] = await Promise.allSettled([commit(owner.id, 4), owner.authorize(http.delete(vehiclePath))]);
  assert.equal(removed.status, 'fulfilled');
  if (committed.status === 'fulfilled') {
    assert.equal(removed.value.status, 409);
    await db.query('DELETE FROM mobility.vehicle_ride_commitments WHERE ride_id = $1', [rideId]);
    await owner.authorize(http.delete(vehiclePath)).expect(204);
  } else {
    assert.ok(invalid(committed.reason));
    assert.equal(removed.value.status, 204);
  }
  await assert.rejects(commit(owner.id, 1), invalid);
});

test('photo routes reject spoofed and oversized media and keep normalized bytes private', async () => {
  const [owner, stranger] = await Promise.all([account(), account()]);
  const { body: vehicle } = await owner.authorize(http.post(path)).send(input).expect(201);
  const vehiclePath = path + '/' + vehicle.id;
  const photo = vehiclePath + '/photo';
  const inputPhoto = await sharp({ create: { width: 640, height: 320, channels: 3, background: '#166534' } })
    .withMetadata().png().toBuffer();
  const attach = (request, bytes = inputPhoto, type = 'image/png') =>
    request.attach('photo', bytes, { filename: 'vehicle.png', contentType: type });
  await http.get(photo).expect(401);
  await attach(stranger.authorize(http.put(photo))).expect(404);
  await attach(owner.authorize(http.put(photo)), inputPhoto, 'image/jpeg').expect(400);
  await attach(owner.authorize(http.put(photo)), Buffer.alloc(5 * 1024 * 1024 + 1)).expect(413);
  await attach(owner.authorize(http.put(photo))).expect(204);
  await stranger.authorize(http.get(photo)).expect(404);
  await stranger.authorize(http.delete(photo)).expect(404);
  const response = await owner.authorize(http.get(photo)).expect('Content-Type', /image\/jpeg/).expect('Cache-Control', 'no-store').expect(200);
  const metadata = await sharp(response.body).metadata();
  assert.equal(metadata.width, 512);
  assert.equal(metadata.exif, undefined);
  assert.equal(metadata.icc, undefined);
  const info = await owner.authorize(http.get(vehiclePath)).expect(200);
  assert.ok(info.body.photoUpdatedAt);
  await owner.authorize(http.delete(photo)).expect(204);
  await owner.authorize(http.get(photo)).expect(404);
});
