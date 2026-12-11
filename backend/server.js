// Entry point: check settings -> connect database -> load ML model -> start listening.
import { env, validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initML } from './services/mlDetectionService.js';
import { logger } from './utils/logger.js';
import app from './app.js';

const line = '========================================';

async function start() {
  logger.info(`${line}\nSECURELINK BACKEND\n${line}`);
  try {
    validateEnv();
  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
    process.exit(1);
  }
  try {
    await connectDB();
  } catch {
    process.exit(1); // connectDB already printed the real error
  }
  await initML();

  const server = app.listen(env.port, (error) => {
    if (error) {
      logger.error('Server could not start', error);
      process.exit(1);
    }
    logger.info(`${line}\nServer running on port ${env.port}\nEnvironment: ${env.nodeEnv}\n${line}`);
  });

  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    logger.info(`${signal} received. Shutting down...`);
    setTimeout(() => process.exit(1), 10000).unref(); // safety net
    server.close(async () => {
      await disconnectDB();
      logger.info('MongoDB disconnected. Goodbye.');
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (error) => logger.error('Unhandled promise rejection', error));
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
  process.exit(1);
});

start();
