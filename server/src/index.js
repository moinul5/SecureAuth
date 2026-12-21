import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

async function start() {
  try {
    await connectDatabase();
  } catch (err) {
    console.error('[server] Could not connect to MongoDB:', err.message);
    console.error(
      '[server] Is local MongoDB running? Expected URI shape: mongodb://127.0.0.1:27017/secureauth',
    );
    console.error('[server] No local MongoDB? Run `npm run test:db` to verify with an in-memory instance.');
    process.exit(1);
  }

  const server = app.listen(env.port, env.host, () => {
    console.log(`[server] SecureAuth API listening on http://${env.host}:${env.port}`);
    console.log(`[server] Health check: http://${env.host}:${env.port}/api/health`);
    console.log(
      `[server] Vulnerable auth (Part 1) gate: ${env.vulnerableAuthEnabled ? 'ENABLED (local dev only)' : 'disabled'}`,
    );
  });

  const shutdown = (signal) => {
    console.log(`\n[server] ${signal} received, shutting down…`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
