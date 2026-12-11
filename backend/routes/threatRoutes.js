import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import * as c from '../controllers/threatController.js';

const router = Router();
router.use(protect);
router.get('/', validate({ query: s.listThreats }), c.listThreats);
router.get('/:id', validate({ params: idParam }), c.getThreat);
router.patch('/:id', authorize('analyst', 'admin'), validate({ params: idParam, body: s.reviewThreat }), c.reviewThreat);
export default router;
