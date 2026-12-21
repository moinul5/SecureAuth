import mongoose from 'mongoose';
import { env } from './env.js';

// readyState: 0 disconnected, 1 connected, 2 connecting, 3 disconnecting
const STATE_NAMES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export function databaseState() {
  return STATE_NAMES[mongoose.connection.readyState] ?? 'unknown';
}

export async function connectDatabase(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[db] connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`[db] connected to ${mongoose.connection.name} (${mongoose.connection.host})`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
