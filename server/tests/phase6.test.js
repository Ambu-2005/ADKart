import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

test('Admin endpoints reject unauthenticated callers with 401', async () => {
  const [analyticsRes, productsRes, categoriesRes, ordersRes, customersRes] = await Promise.all([
    request(app).get('/api/v1/admin/analytics'),
    request(app).get('/api/v1/admin/products'),
    request(app).get('/api/v1/admin/categories'),
    request(app).get('/api/v1/admin/orders'),
    request(app).get('/api/v1/admin/customers')
  ]);

  assert.equal(analyticsRes.status, 401);
  assert.equal(productsRes.status, 401);
  assert.equal(categoriesRes.status, 401);
  assert.equal(ordersRes.status, 401);
  assert.equal(customersRes.status, 401);
});

test('Unknown API route returns structured 404 JSON', async () => {
  const res = await request(app).get('/api/v1/nonexistent-endpoint');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('CORS allows deployed Render and local origins on normal, preflight, and error responses and returns 403 for unknown origins', async () => {
  for (const allowedOrigin of [
    'https://adkart-store.onrender.com',
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ]) {
    const okRes = await request(app).get('/api/v1/health').set('Origin', allowedOrigin);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.headers['access-control-allow-origin'], allowedOrigin);
    assert.equal(okRes.headers['access-control-allow-credentials'], 'true');

    const preflight = await request(app).options('/api/v1/products/home').set('Origin', allowedOrigin);
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers['access-control-allow-origin'], allowedOrigin);

    const errRes = await request(app).get('/api/v1/nonexistent-endpoint').set('Origin', allowedOrigin);
    assert.equal(errRes.status, 404);
    assert.equal(errRes.headers['access-control-allow-origin'], allowedOrigin);
  }

  const blockedRes = await request(app).get('/api/v1/health').set('Origin', 'https://evil.example.com');
  assert.equal(blockedRes.status, 403);
  assert.equal(blockedRes.body.success, false);
});
