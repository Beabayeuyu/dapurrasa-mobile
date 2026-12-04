process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-key-for-dapurrasa-backend-tests';
process.env.DB_NAME = 'dapurrasa_test';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/app');
const { pool } = require('../src/config/db');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('GET / mengembalikan informasi service', async () => {
  const response = await fetch(`${baseUrl}/`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.service, 'DapurRasa API');
  assert.ok(response.headers.get('x-request-id'));
});

test('GET /health melaporkan status database', async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.ok([200, 503].includes(response.status));
  assert.equal(body.data ? body.data.database : body.error.code, response.status === 200 ? 'up' : 'DATABASE_UNAVAILABLE');
});

test('endpoint tidak dikenal mengembalikan 404 JSON', async () => {
  const response = await fetch(`${baseUrl}/api/tidak-ada`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'NOT_FOUND');
});

test('GET /api/auth/me tanpa token mengembalikan 401', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});

test('GET /api/auth/me dengan token tidak valid mengembalikan 401', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: 'Bearer token-palsu' },
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'INVALID_TOKEN');
});

test('PATCH /api/auth/me tanpa token mengembalikan 401', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Nama Baru' }),
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});

test('POST /api/auth/me/avatar tanpa token mengembalikan 401', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me/avatar`, {
    method: 'POST',
    body: new FormData(),
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});

test('POST /api/auth/register memvalidasi body sebelum menyentuh database', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A' }),
  });
  const body = await response.json();

  assert.equal(response.status, 422);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'password'));
  assert.ok(body.error.details.some((detail) => detail.field === 'accept_terms'));
});

test('POST /api/auth/login memvalidasi identifier', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'Password123!' }),
  });
  const body = await response.json();

  assert.equal(response.status, 422);
  assert.ok(body.error.details.some((detail) => detail.field === 'identifier'));
});

test('GET /api/products memvalidasi query', async () => {
  const response = await fetch(`${baseUrl}/api/products?limit=100&sort=termurah`);
  const body = await response.json();

  assert.equal(response.status, 422);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
});
