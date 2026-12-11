// Creates the first administrator:  npm run seed:admin
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from .env. Never changes an existing account.
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import { password as passwordRule } from '../routes/schemas.js';
import { logger } from '../utils/logger.js';

const { ADMIN_NAME = 'Administrator', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

try {
  if (!env.mongoUri || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  const check = passwordRule.safeParse(ADMIN_PASSWORD);
  if (!check.success) throw new Error(check.error.issues[0].message);
  await connectDB();
  if (await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })) {
    logger.warn('An account with ADMIN_EMAIL already exists. Nothing changed.');
  } else {
    const admin = await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
    await UserProfile.create({ user_id: admin._id });
    logger.info(`Admin created: ${admin.email}. You can now remove ADMIN_PASSWORD from .env`);
  }
} catch (error) {
  logger.error('Admin seeding failed', error);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
