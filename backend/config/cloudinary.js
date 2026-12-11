// Cloudinary setup and small upload/delete helpers (files go straight from memory).
import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';
import { logger } from '../utils/logger.js';
import { ApiError } from '../utils/ApiError.js';

const { cloudName, apiKey, apiSecret } = env.cloudinary;
export const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);
if (isCloudinaryConfigured) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

export function assertCloudinary() {
  if (!isCloudinaryConfigured) throw new ApiError(503, 'File storage is not configured. Add the CLOUDINARY_* values to .env');
}

export function uploadBuffer(buffer, options) {
  assertCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        logger.error('Cloudinary upload failed', error);
        return reject(new ApiError(502, `Cloudinary upload failed: ${error.message}`));
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

// Deleting is "best effort": a failure is logged but does not undo the user's action.
export async function deleteAsset(publicId, options = {}) {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true, ...options });
  } catch (error) {
    logger.error(`Cloudinary delete failed for ${publicId}`, error);
  }
}

export default cloudinary;
