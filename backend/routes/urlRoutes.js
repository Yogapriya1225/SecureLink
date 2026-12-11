import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import * as c from '../controllers/urlController.js';

const router = Router();
router.use(protect);
router.post('/', validate({ body: s.createUrl }), c.createUrl);
router.get('/', validate({ query: s.listUrls }), c.listUrls);
router.get('/:id', validate({ params: idParam }), c.getUrl);
router.put('/:id', validate({ params: idParam, body: s.updateUrl }), c.updateUrl);
router.delete('/:id', validate({ params: idParam }), c.deleteUrl);
export default router;
