import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import * as admin from '../controllers/adminController.js';
import { listUrls } from '../controllers/urlController.js';
import { listThreats, reviewThreat } from '../controllers/threatController.js';

const router = Router();
router.use(protect, authorize('admin')); // every route below is admin only
router.get('/users', validate({ query: s.listUsers }), admin.listUsers);
router.get('/users/:id', validate({ params: idParam }), admin.getUser);
router.patch('/users/:id', validate({ params: idParam, body: s.updateUser }), admin.updateUser);
router.get('/analysts', validate({ query: s.page }), admin.listAnalysts);
router.post('/analysts', validate({ body: s.register }), admin.createAnalyst);
router.get('/submissions', validate({ query: s.listUrls }), listUrls);
router.get('/threats', validate({ query: s.listThreats }), listThreats);
router.patch('/threats/:id', validate({ params: idParam, body: s.reviewThreat }), reviewThreat);
router.get('/statistics', admin.statistics);
export default router;
