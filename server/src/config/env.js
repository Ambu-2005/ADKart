import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/+$/, '');

const REQUIRED_CORS_ORIGINS = [
  'https://adkart-store.onrender.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const parseOrigins = (raw) => {
  const configured = String(raw || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return [...new Set([...configured, ...REQUIRED_CORS_ORIGINS])];
};

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : 'adkart_dev_fallback_secret_change_me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: parseOrigins(process.env.CLIENT_URL),
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  aiChatEnabled: process.env.AI_CHAT_ENABLED !== 'false',
  aiMaxHistory: Math.max(2, Math.min(30, Number(process.env.AI_MAX_HISTORY) || 12)),
  aiRequestTimeoutMs: Math.max(5000, Math.min(60000, Number(process.env.AI_REQUEST_TIMEOUT_MS) || 30000))
};

export function validateEnv() {
  const warnings = [];
  if (!env.mongoUri) {
    warnings.push('MONGO_URI is not set. Database operations will fail until configured.');
  }
  if (env.aiChatEnabled && !env.geminiApiKey) {
    warnings.push('GEMINI_API_KEY is not set. AI Shopping Agent will run in database-backed fallback mode.');
  }
  if (env.nodeEnv === 'production' && (!env.jwtSecret || env.jwtSecret.length < 32)) {
    throw new Error('FATAL: JWT_SECRET must be at least 32 characters in production.');
  }
  return warnings;
}
