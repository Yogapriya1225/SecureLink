import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import * as c from '../controllers/scanController.js';

const router = Router();
router.use(protect);
router.post('/:submission_id', validate({ params: s.submissionIdParam }), c.createScan);
router.get('/', validate({ query: s.listScans }), c.listScans);
router.get('/:id', validate({ params: idParam }), c.getScan);
export default router;
