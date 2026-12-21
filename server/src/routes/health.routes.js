import { Router } from 'express';
import mongoose from 'mongoose';
import { databaseState } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

// GET /api/health — proves the API is up and reports the real DB state.
// It deliberately returns no secrets, versions of auth logic, or user data.
router.get('/health', async (_req, res) => {
  let dbPing = null;
  if (mongoose.connection.readyState === 1) {
    try {
      const started = Date.now();
      await mongoose.connection.db.admin().ping();
      dbPing = { ok: true, ms: Date.now() - started };
    } catch {
      dbPing = { ok: false, ms: null };
    }
  }

  const healthy = dbPing?.ok === true;
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    service: 'secureauth-server',
    environment: env.nodeEnv,
    database: databaseState(),
    dbPing,
    vulnerableAuthEnabled: env.vulnerableAuthEnabled,
    timestamp: new Date().toISOString(),
  });
});

export default router;
