import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../utils/pricing.js';

export const STORE_POLICIES = {
  shipping: {
    title: 'Shipping & Delivery Policy',
    summary: `Orders of ₹${FREE_SHIPPING_THRESHOLD} or above qualify for FREE delivery across India. Orders below ₹${FREE_SHIPPING_THRESHOLD} have a flat ₹${STANDARD_SHIPPING_FEE} shipping fee.`,
    details: [
      'Standard delivery across metro cities takes 2–4 business days; other serviceable pincodes take 4–7 business days.',
      'Order tracking stages visible in My Orders: Placed -> Confirmed -> Packed -> Shipped -> Out for Delivery -> Delivered.'
    ]
  },
  returns: {
    title: 'Returns & Replacement Policy',
    summary: 'Eligible delivered items can be returned or replaced within 7 days of delivery in unused condition with original packaging.',
    details: [
      'Perishable grocery items and opened personal hygiene products are non-returnable unless damaged or defective on arrival.',
      'Damaged, defective, or incorrect items are replaced or refunded after quality verification.'
    ]
  },
  refunds: {
    title: 'Refund Policy',
    summary: 'Prepaid Razorpay refunds are processed back to the original payment method within 5–7 business days after pickup/cancellation verification.',
    details: [
      'Cancelled prepaid orders trigger refund status tracking on the Order Detail page.',
      'For Cash on Delivery (COD) returns, refund timing depends on payout verification with ADKart Customer Support.'
    ]
  },
  cancellation: {
    title: 'Order Cancellation Policy',
    summary: 'You can cancel your order directly from My Orders while its status is Placed or Confirmed.',
    details: [
      'Once an order moves to Packed, Shipped, or Out for Delivery, self-service cancellation is disabled and requires customer support verification.',
      'Stock for cancelled items is automatically restored.'
    ]
  },
  payments: {
    title: 'Payments & Security Policy',
    summary: 'ADKart supports Cash on Delivery (COD) and Razorpay online payments (UPI, Cards, NetBanking, Wallets in test/sandbox or live mode).',
    details: [
      'All Razorpay transactions are verified server-side using HMAC-SHA256 signatures before an order is confirmed.',
      'ADKart never stores card numbers, CVV, or UPI PINs.'
    ]
  },
  account: {
    title: 'Account & Password Support',
    summary: 'Manage your profile, saved addresses, and password from Account & Lists -> Profile, or use Forgot Password on the Sign In page.',
    details: [
      'Password resets use a 15-minute SHA-256-hashed reset token.',
      'All personal orders, cart items, and saved addresses require JWT authentication.'
    ]
  },
  escalation: {
    title: 'ADKart Customer Support Escalation',
    summary: 'For account-specific disputes, post-dispatch cancellations, or billing discrepancies, escalate to ADKart Human Support.',
    channels: [
      'Email: support@adkart.in (24–48 hour SLA)',
      'In-App Help: Open Orders -> Select Order -> Reference your Order Number (e.g., ADK-...)'
    ]
  }
};

export function lookupStorePolicies(topic = 'all') {
  const normalized = String(topic || 'all').trim().toLowerCase();
  if (!normalized || normalized === 'all') {
    return {
      found: true,
      policies: STORE_POLICIES
    };
  }

  const matchedEntries = Object.entries(STORE_POLICIES).filter(([key, val]) => {
    const haystack = `${key} ${val.title} ${val.summary}`.toLowerCase();
    return haystack.includes(normalized) || normalized.includes(key);
  });

  if (matchedEntries.length === 0) {
    return {
      found: false,
      needsCustomerSupportVerification: true,
      message: `No exact automated policy covers "${topic}". Please escalate this query to ADKart Customer Support.`,
      escalation: STORE_POLICIES.escalation
    };
  }

  return {
    found: true,
    policies: Object.fromEntries(matchedEntries),
    escalation: STORE_POLICIES.escalation
  };
}
