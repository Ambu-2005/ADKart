import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { verifyRazorpaySignature } from '../src/controllers/paymentController.js';

const app = createApp();

test('verifyRazorpaySignature accepts valid HMAC-SHA256 signature and rejects tampered ones', () => {
  const secret = 'rzp_test_secret_12345';
  const orderId = 'order_ADK123';
  const paymentId = 'pay_ADK999';
  const validSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: validSignature, secret }),
    true
  );

  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: '0'.repeat(validSignature.length),
      secret
    }),
    false
  );

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: 'short', secret }),
    false
  );
});

test('Order and payment endpoints reject unauthenticated requests with 401', async () => {
  const [codRes, myRes, rzpOrderRes, rzpVerifyRes] = await Promise.all([
    request(app).post('/api/v1/orders/cod').send({ addressId: '507f1f77bcf86cd799439011' }),
    request(app).get('/api/v1/orders/my'),
    request(app).post('/api/v1/payments/razorpay/order').send({ addressId: '507f1f77bcf86cd799439011' }),
    request(app).post('/api/v1/payments/razorpay/verify').send({})
  ]);

  assert.equal(codRes.status, 401);
  assert.equal(myRes.status, 401);
  assert.equal(rzpOrderRes.status, 401);
  assert.equal(rzpVerifyRes.status, 401);
});
