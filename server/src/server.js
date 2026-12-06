import { env, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { warmHomeFeedCache } from './controllers/productController.js';
import { fetchCategoriesList } from './controllers/categoryController.js';

function warmCatalogCaches() {
  Promise.all([warmHomeFeedCache(), fetchCategoriesList()]).catch((err) => {
    console.warn('[Cache] Warmup deferred:', err.message);
  });
}

async function bootstrap() {
  const warnings = validateEnv();
  warnings.forEach((w) => console.warn(`[ENV] ${w}`));

  const tryConnect = async () => {
    try {
      const connected = await connectDB();
      if (connected) {
        warmCatalogCaches();
      }
    } catch (error) {
      console.error('[DB] Connection failed, retrying in 5s:', error.message);
      setTimeout(tryConnect, 5000);
    }
  };
  await tryConnect();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[API] ADKart server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`[API] ${signal} received. Closing server...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();
