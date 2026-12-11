// Builds the Express app (no listening here, so it can be tested on its own).
import { env } from './config/env.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { isDBConnected } from './config/db.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { noOperators, validate } from './middlewares/validateMiddleware.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import { redirect } from './controllers/shortLinkController.js';
import { shortCode } from './routes/schemas.js';
import { openapi } from './docs/openapi.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import urlRoutes from './routes/urlRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import threatRoutes from './routes/threatRoutes.js';
import shortLinkRoutes from './routes/shortLinkRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
app.set('trust proxy', env.trustProxy); // set TRUST_PROXY=1 behind a load balancer
app.use(requestLogger);
app.use(helmet());
// Only listed browser origins are allowed. Tools like Postman send no Origin header.
app.use(cors({ origin: env.clientUrls }));
app.use(express.json({ limit: '20kb' }));
app.use(noOperators);

app.get('/api/health', (_req, res) => {
  const ok = isDBConnected();
  res.status(ok ? 200 : 503).json({
    success: ok,
    message: ok ? 'SecureLink backend is running' : 'SecureLink backend is running but the database is unavailable',
    database: ok ? 'connected' : 'disconnected',
  });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests' } }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/urls', urlRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/short-links', shortLinkRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

app.get('/s/:short_code', rateLimit({ windowMs: 60 * 1000, limit: 120 }), validate({ params: shortCode }), redirect);

app.use(notFound);
app.use(errorHandler);
export default app;
