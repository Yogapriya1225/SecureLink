// Logs method, path, status and time. Query strings, bodies and tokens are not logged.
import { logger } from '../utils/logger.js';

export function requestLogger(req, res, next) {
  const started = Date.now();
  const path = req.originalUrl.split('?')[0];
  res.on('finish', () =>
    logger.info(`[HTTP] ${new Date().toISOString()} ${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms`)
  );
  next();
}
