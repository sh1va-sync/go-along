const request = require('supertest');
const { createApp } = require('../dist/main.js');

let app;

beforeAll(async () => {
  app = await createApp();
  await app.init();
});

afterAll(async () => {
  await app?.close();
});

test('Supertest reaches the real ready endpoint through Nest', async () => {
  const response = await request(app.getHttpServer()).get('/api/v1/health/ready').expect(200);
  expect(response.body).toEqual({ status: 'ok', database: 'up', postgis: 'enabled' });
});

test('Supertest receives a structured 404 for an unknown route', async () => {
  const response = await request(app.getHttpServer()).get('/api/v1/not-here').expect(404);
  expect(response.body).toMatchObject({ code: 'NOT_FOUND', statusCode: 404 });
});
