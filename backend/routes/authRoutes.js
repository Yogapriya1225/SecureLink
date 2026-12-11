import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { register, login, logout, me } from '../controllers/authController.js';
import * as s from './schemas.js';

// Slows down password guessing.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many attempts. Try again later.' } });

const router = Router();
router.post('/register', authLimiter, validate({ body: s.register }), register);
router.post('/login', authLimiter, validate({ body: s.login }), login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
export default router;
