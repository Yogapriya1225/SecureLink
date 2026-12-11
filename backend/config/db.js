// MongoDB Atlas connection using Mongoose.
import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const CONNECT_OPTIONS = { serverSelectionTimeoutMS: 10000 };
const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

function isSrvLookupError(error) {
  return error?.syscall === 'querySrv' || /querySrv/i.test(error?.message || '');
}

async function connectWithSrvFallback() {
  try {
    await mongoose.connect(env.mongoUri, CONNECT_OPTIONS);
  } catch (error) {
    if (!env.mongoUri.startsWith('mongodb+srv://') || !isSrvLookupError(error)) throw error;
    logger.warn('SRV DNS lookup failed with system DNS; retrying with public DNS...');
    dns.setServers(FALLBACK_DNS_SERVERS);
    await mongoose.connect(env.mongoUri, CONNECT_OPTIONS);
  }
}

export async function connectDB() {
  logger.info('Connecting to MongoDB Atlas...');
  try {
    await connectWithSrvFallback();
  } catch (error) {
    logger.error('MongoDB Connection Failed!', error);
    throw error; // server.js decides to exit
  }
  logger.info('MongoDB Connected Successfully!');
  logger.info(`Database: ${mongoose.connection.name}`);

  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', err));
}

export const isDBConnected = () => mongoose.connection.readyState === 1;
export const disconnectDB = () => mongoose.disconnect();
