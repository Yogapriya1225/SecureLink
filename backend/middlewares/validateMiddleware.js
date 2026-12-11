// Validates input with Zod and blocks MongoDB operator injection.
import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const idParam = z.object({ id: objectId });
export const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

// Rejects keys such as "$gt" or "a.b" anywhere in the body.
const hasBadKey = (value) =>
  value !== null && typeof value === 'object' &&
  Object.entries(value).some(([k, v]) => k.startsWith('$') || k.includes('.') || hasBadKey(v));

export const noOperators = (req, _res, next) =>
  hasBadKey(req.body) ? next(new ApiError(400, 'Request contains forbidden characters in field names')) : next();

// validate({ body, params, query }) puts the cleaned values in req.valid
export const validate = (schemas) => (req, _res, next) => {
  req.valid = req.valid || {};
  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.') || part, message: i.message }));
      return next(new ApiError(400, 'Validation failed', details));
    }
    req.valid[part] = result.data;
  }
  next();
};
