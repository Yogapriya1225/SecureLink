// Use after protect:  router.use(protect, authorize('admin'))
import { ApiError } from '../utils/ApiError.js';

export const authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'You do not have permission for this action'));
