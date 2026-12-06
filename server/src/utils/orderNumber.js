import crypto from 'crypto';

export function generateOrderNumber() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ADK-${year}-${suffix}`;
}
