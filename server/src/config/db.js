import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

dns.setDefaultResultOrder('ipv4first');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Keep OS DNS if custom resolver override is unavailable
}

export async function connectDB() {
  if (!env.mongoUri) {
    console.warn('[DB] Skipping MongoDB connection: MONGO_URI is not configured.');
    return false;
  }

  mongoose.set('strictQuery', true);
  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err.message);
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 15000,
    heartbeatFrequencyMS: 10000,
    maxPoolSize: 5,
    minPoolSize: 1
  });
  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  return true;
}

export function getDbState() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
