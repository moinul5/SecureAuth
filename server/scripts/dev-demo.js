/**
 * Demo mode: run the API with a temporary in-memory MongoDB.
 * No MongoDB installation needed — but data resets every restart.
 * For keeping accounts between runs, install local MongoDB and use `npm run dev`.
 */
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';

const { MongoMemoryServer } = await import('mongodb-memory-server');
const memoryServer = await MongoMemoryServer.create();
await connectDatabase(memoryServer.getUri('secureauth'));
app.listen(env.port, env.host, () => {
  console.log(`[demo] API on http://${env.host}:${env.port} (temporary database, resets on restart)`);
});
