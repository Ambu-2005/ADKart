import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKUP_DIR = path.resolve(__dirname, '../../backups');

export async function backupDatabase({ silent = false } = {}) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const db = mongoose.connection.db;
  const collections = ['categories', 'products', 'users', 'orders', 'carts', 'wishlists', 'addresses', 'reviews'];
  const snapshot = {
    createdAt: new Date().toISOString(),
    database: mongoose.connection.name,
    counts: {},
    collections: {}
  };

  for (const name of collections) {
    const exists = await db.listCollections({ name }).hasNext();
    const docs = exists ? await db.collection(name).find({}).toArray() : [];
    // Redact sensitive auth fields in JSON snapshots
    snapshot.collections[name] =
      name === 'users'
        ? docs.map(({ passwordHash, password, resetPasswordTokenHash, ...safe }) => safe)
        : docs;
    snapshot.counts[name] = docs.length;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(BACKUP_DIR, `backup-${stamp}.json`);
  fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2));
  if (!silent) {
    console.log(`[BACKUP] Saved snapshot to ${filePath}`, snapshot.counts);
  }
  return { filePath, counts: snapshot.counts };
}

const isDirectExecution =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectExecution) {
  (async () => {
    try {
      if (!env.mongoUri) {
        console.error('[BACKUP] MONGO_URI is not configured in server/.env');
        process.exit(1);
      }
      await connectDB();
      await backupDatabase();
      await mongoose.disconnect();
      process.exit(0);
    } catch (error) {
      console.error('[BACKUP] Failed:', error);
      process.exit(1);
    }
  })();
}
