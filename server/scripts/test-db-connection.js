/**
 * connectivity test.
 *
 * Default: spins up a throwaway in-memory MongoDB (mongodb-memory-server),
 * connects through the app's real connectDatabase(), pings it, and exits.
 * This proves the Mongoose wiring works even before you install MongoDB.
 *
 * To test YOUR local MongoDB instead:
 *   TEST_MONGODB_URI=mongodb://127.0.0.1:27017/secureauth npm run test:db
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase, databaseState } from '../src/config/db.js';

async function main() {
  let memoryServer = null;
  let uri = process.env.TEST_MONGODB_URI;

  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    console.log('[test:db] starting in-memory MongoDB (first run downloads a binary)…');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('secureauth');
  } else {
    console.log('[test:db] testing the MongoDB at TEST_MONGODB_URI…');
  }

  try {
    await connectDatabase(uri);
    const ping = await mongoose.connection.db.admin().ping();
    console.log(`[test:db] state=${databaseState()} ping=${JSON.stringify(ping)}`);
    if (ping.ok !== 1) throw new Error('MongoDB ping did not return ok: 1');
    console.log('[test:db] PASS — backend can connect to MongoDB.');
  } finally {
    await disconnectDatabase();
    if (memoryServer) await memoryServer.stop();
  }
}

main().catch((err) => {
  console.error('[test:db] FAIL —', err.message);
  process.exit(1);
});
