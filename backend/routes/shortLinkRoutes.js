import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, idParam } from '../middlewares/validateMiddleware.js';
import * as s from './schemas.js';
import * as c from '../controllers/shortLinkController.js';

const router = Router();
router.use(protect);
router.post('/', validate({ body: s.createLink }), c.create);
router.get('/', validate({ query: s.listLinks }), c.list);
router.get('/:id', validate({ params: idParam }), c.getOne);
router.patch('/:id', validate({ params: idParam, body: s.updateLink }), c.update);
router.delete('/:id', validate({ params: idParam }), c.remove);
export default router;
