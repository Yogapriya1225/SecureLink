// Keeps the upload in memory and checks both the declared type and the real file bytes.
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 10 },
  fileFilter: (_req, file, cb) =>
    ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(415, 'Only JPG, PNG or WEBP images are allowed')),
});

export const isRealImage = (b) =>
  (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
  b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
  (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');

export const uploadProfileImage = [
  upload.single('profile_image'),
  (req, _res, next) =>
    req.file && !isRealImage(req.file.buffer) ? next(new ApiError(415, 'File content is not a valid image')) : next(),
];
