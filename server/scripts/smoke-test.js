/**
 * smoke test: boots the real Express app against a throwaway
 * in-memory MongoDB and checks the health endpoint end to end.
 *   npm run test:smoke
 */
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';

async function main() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const memoryServer = await MongoMemoryServer.create();
  await connectDatabase(memoryServer.getUri('secureauth'));

  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  try {
    const healthRes = await fetch(`${base}/api/health`);
    const health = await healthRes.json();
    console.log(`[smoke] GET /api/health -> ${healthRes.status}`, JSON.stringify(health));
    if (healthRes.status !== 200 || health.status !== 'ok' || health.database !== 'connected') {
      throw new Error('Health endpoint did not report ok/connected');
    }
    if (!healthRes.headers.get('x-content-type-options')) {
      throw new Error('Helmet security headers missing');
    }
    console.log('[smoke] Helmet headers present (x-content-type-options: nosniff)');

    const missingRes = await fetch(`${base}/api/does-not-exist`);
    console.log(`[smoke] GET /api/does-not-exist -> ${missingRes.status}`);
    if (missingRes.status !== 404) throw new Error('Unknown route should return 404');

    console.log('[smoke] PASS — API + MongoDB + security headers all working.');
  } finally {
    server.close();
    await disconnectDatabase();
    await memoryServer.stop();
  }
}

main().catch((err) => {
  console.error('[smoke] FAIL —', err.message);
  process.exit(1);
});
