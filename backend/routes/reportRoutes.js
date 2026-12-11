import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import * as c from '../controllers/reportController.js';

const router = Router();
router.use(protect);
router.post('/', validate({ body: s.createReport }), c.createReport);
router.get('/', validate({ query: s.listReports }), c.listReports);
router.get('/:id', validate({ params: idParam }), c.getReport);
router.get('/:id/download', validate({ params: idParam }), c.downloadReport);
router.patch('/:id', validate({ params: idParam, body: s.updateReport }), c.updateReport);
router.delete('/:id', validate({ params: idParam }), c.deleteReport);
export default router;
