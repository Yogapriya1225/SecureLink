import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import { getAnalytics } from '../controllers/analyticsController.js';

const router = Router();
router.get('/:short_link_id', protect, validate({ params: s.linkIdParam, query: s.analytics }), getAnalytics);
export default router;
