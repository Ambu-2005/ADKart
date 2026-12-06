import crypto from 'crypto';
import { env } from '../config/env.js';
import { getRazorpayClient, isRazorpayConfigured } from '../config/razorpay.js';
import { createOrderFromValidatedCart, prepareValidatedCheckout } from '../utils/orderService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export const createRazorpayOrder = asyncHandler(async (req, res, next) => {
  if (!isRazorpayConfigured()) {
    return next(
      new AppError(
        'Razorpay sandbox keys are not configured on the server. Use Cash on Delivery or configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET.',
        503
      )
    );
  }

  const { addressId } = req.body;
  const { pricing } = await prepareValidatedCheckout(req.user._id, addressId);

  const razorpay = getRazorpayClient();
  const amountPaise = Math.round(pricing.summary.totalAmount * 100);
  const receipt = `adk_${req.user._id.toString().slice(-6)}_${Date.now()}`;

  const rzpOrder = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes: {
      userId: req.user._id.toString(),
      addressId: String(addressId)
    }
  });

  res.status(201).json({
    success: true,
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: env.razorpayKeyId,
    summary: pricing.summary
  });
});

export const verifyAndPlaceRazorpayOrder = asyncHandler(async (req, res, next) => {
  if (!isRazorpayConfigured()) {
    return next(new AppError('Razorpay sandbox is not configured on the server.', 503));
  }

  const { addressId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const isSignatureValid = verifyRazorpaySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    secret: env.razorpayKeySecret
  });

  if (!isSignatureValid) {
    return next(
      new AppError('Payment verification failed. Signature mismatch; order was not confirmed.', 400)
    );
  }

  const order = await createOrderFromValidatedCart({
    userId: req.user._id,
    addressId,
    paymentMethod: 'RAZORPAY',
    paymentStatus: 'paid',
    paymentDetails: {
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignatureVerified: true,
      verifiedAt: new Date()
    },
    initialOrderStatus: 'Confirmed',
    statusNote: 'Razorpay payment verified and order confirmed.'
  });

  res.status(201).json({
    success: true,
    message: 'Payment verified and order confirmed!',
    order
  });
});
