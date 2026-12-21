import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const env = {
  nodeEnv,
  isDevelopment: nodeEnv === 'development',
  // Bind to loopback by default: this academic app (especially the
  // intentionally vulnerable Part 1) must never face a public network.
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 5000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:5173',
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/secureauth',
  // Hard gate for Part 1: vulnerable routes mount only in local development
  // AND when explicitly enabled. Either condition alone is not enough.
  vulnerableAuthEnabled:
    nodeEnv === 'development' && process.env.ENABLE_VULNERABLE_AUTH === 'true',
  // Set JWT_SECRET in server/.env. The fallback exists only so the local
  // demo runs out of the box; it is not a real secret.
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
};
