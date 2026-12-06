import Razorpay from 'razorpay';
import { env } from './env.js';

export function isRazorpayConfigured() {
  return (
    Boolean(env.razorpayKeyId) &&
    Boolean(env.razorpayKeySecret) &&
    !env.razorpayKeyId.includes('your_key_id') &&
    !env.razorpayKeySecret.includes('your_razorpay_test_secret')
  );
}

export function getRazorpayClient() {
  if (!isRazorpayConfigured()) {
    return null;
  }
  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret
  });
}
