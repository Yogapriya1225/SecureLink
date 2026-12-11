// Verifies the "Authorization: Bearer <token>" header and sets req.user.
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logger } from '../utils/logger.js';

function fail(req, reason) {
  logger.warn(`Authentication failed (${reason}) on ${req.method} ${req.baseUrl}${req.path}`);
  throw new ApiError(401, reason);
}

export const protect = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) fail(req, 'Authentication token missing');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    fail(req, error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token');
  }

  // Read the user from the database so role changes and deactivation apply immediately.
  const user = await User.findById(payload.sub).select('+token_version');
  if (!user || user.token_version !== payload.tv) fail(req, 'Token is no longer valid');
  if (!user.is_active) fail(req, 'Account is deactivated');
  req.user = user;
  next();
});
