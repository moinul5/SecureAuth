import { env } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
}

// Central error handler: consistent JSON shape, no stack traces to clients.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({
    error: status >= 500 && !env.isDevelopment ? 'Internal server error' : err.message,
  });
}
