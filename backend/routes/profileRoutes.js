import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { validate, noOperators } from '../middlewares/validateMiddleware.js';
import { uploadProfileImage } from '../middlewares/uploadMiddleware.js';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import * as s from './schemas.js';

const router = Router();
router.use(protect);
router.get('/', getProfile);
// Accepts JSON or multipart/form-data (field "profile_image").
router.put('/', uploadProfileImage, noOperators, validate({ body: s.profile }), updateProfile);
export default router;
