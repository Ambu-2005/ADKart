import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { calculateCartPricing } from '../src/utils/pricing.js';
import { signAuthToken, verifyAuthToken } from '../src/utils/jwt.js';
import { authorize } from '../src/middleware/auth.js';
import { hashResetToken } from '../src/controllers/authController.js';
import { User } from '../src/models/User.js';

const app = createApp();

test('GET /api/v1/health returns 200 and rate-limit headers', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'adkart-api');
  assert.ok(res.headers['ratelimit-limit']);
});

test('POST /api/v1/auth/register rejects invalid email and short password with 400', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    name: 'A',
    email: 'not-an-email',
    password: '123'
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('Protected routes reject unauthenticated callers with 401', async () => {
  const [cartRes, wishlistRes, addrRes, meRes] = await Promise.all([
    request(app).get('/api/v1/cart'),
    request(app).get('/api/v1/wishlist'),
    request(app).get('/api/v1/addresses'),
    request(app).get('/api/v1/auth/me')
  ]);
  assert.equal(cartRes.status, 401);
  assert.equal(wishlistRes.status, 401);
  assert.equal(addrRes.status, 401);
  assert.equal(meRes.status, 401);
});

test('JWT sign & verify preserves subject and role', () => {
  const token = signAuthToken({ _id: '507f1f77bcf86cd799439011', role: 'admin' });
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'admin');
});

test('authorize middleware rejects customer role for admin routes', () => {
  const mw = authorize('admin');
  let capturedErr = null;
  mw({ user: { role: 'customer' } }, {}, (err) => {
    capturedErr = err;
  });
  assert.ok(capturedErr);
  assert.equal(capturedErr.statusCode, 403);
});

test('calculateCartPricing computes server-side discounts and shipping fee accurately', () => {
  const resultBelowThreshold = calculateCartPricing([
    {
      quantity: 1,
      product: {
        _id: 'p1',
        slug: 'item-1',
        title: 'Item 1',
        brand: 'BrandA',
        sku: 'SKU1',
        price: 500,
        discountPercent: 20,
        stock: 10,
        isActive: true,
        images: [{ url: 'https://example.com/a.jpg' }]
      }
    }
  ]);

  assert.equal(resultBelowThreshold.summary.subtotal, 400);
  assert.equal(resultBelowThreshold.summary.discountTotal, 100);
  assert.equal(resultBelowThreshold.summary.shippingFee, 49);
  assert.equal(resultBelowThreshold.summary.totalAmount, 449);

  const resultFreeShipping = calculateCartPricing([
    {
      quantity: 2,
      product: {
        _id: 'p1',
        slug: 'item-1',
        title: 'Item 1',
        brand: 'BrandA',
        sku: 'SKU1',
        price: 500,
        discountPercent: 20,
        stock: 10,
        isActive: true,
        images: [{ url: 'https://example.com/a.jpg' }]
      }
    }
  ]);

  assert.equal(resultFreeShipping.summary.subtotal, 800);
  assert.equal(resultFreeShipping.summary.shippingFee, 0);
  assert.equal(resultFreeShipping.summary.totalAmount, 800);
});

test('Forgot/reset password validation rejects invalid inputs and hashes reset tokens deterministically', async () => {
  const [forgotRes, resetRes] = await Promise.all([
    request(app).post('/api/v1/auth/forgot-password').send({ email: 'bad-email' }),
    request(app).post('/api/v1/auth/reset-password').send({ token: '', newPassword: '123' })
  ]);
  assert.equal(forgotRes.status, 400);
  assert.equal(resetRes.status, 400);

  const hashA = hashResetToken('sample-reset-token');
  const hashB = hashResetToken('sample-reset-token');
  assert.equal(hashA, hashB);
  assert.equal(hashA.length, 64);
});

test('User.comparePassword handles missing hashes safely and supports passwordHash and legacy password fields', async () => {
  const bcrypt = (await import('bcryptjs')).default;
  const hash = await bcrypt.hash('TestPass123', 10);

  const missingHashUser = new User({ name: 'No Hash', email: 'nohash@example.com' });
  assert.equal(await missingHashUser.comparePassword('TestPass123'), false);

  const modernUser = new User({ name: 'Modern', email: 'modern@example.com', passwordHash: hash });
  assert.equal(await modernUser.comparePassword('TestPass123'), true);
  assert.equal(await modernUser.comparePassword('WrongPass'), false);

  const legacyUser = new User({ name: 'Legacy', email: 'legacy@example.com', password: hash });
  assert.equal(await legacyUser.comparePassword('TestPass123'), true);
  assert.equal(await legacyUser.comparePassword('WrongPass'), false);
});
