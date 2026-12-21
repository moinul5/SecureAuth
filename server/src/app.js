import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import vulnerableRoutes from './modules/vulnerable/vulnerable.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Baseline hardening for the whole API. (Part 1's weaknesses in will
// be in its auth logic — password storage, no rate limit/lockout/2FA — not
// in missing transport headers, so the comparison stays fair and focused.)
app.use(helmet());
app.disable('x-powered-by');

// Only our own frontend may call the API, and cookies may flow.
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  }),
);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api', healthRoutes);

// Part 1 (vulnerable) — mounted ONLY behind the double gate.
if (env.vulnerableAuthEnabled) {
  app.use('/api/vulnerable', vulnerableRoutes);
} else {
  app.use('/api/vulnerable', (_req, res) =>
    res.status(404).json({ error: 'Vulnerable auth is disabled outside local development.' }),
  );
}

// Part 2 (secure) mounts at /api/secure/* next.

app.use(notFound);
app.use(errorHandler);

export default app;
