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
