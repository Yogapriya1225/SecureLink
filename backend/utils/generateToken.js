// Creates a signed JWT. token_version lets logout invalidate old tokens.
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const generateToken = (user) =>
  jwt.sign({ sub: String(user._id), tv: user.token_version }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256',
  });
