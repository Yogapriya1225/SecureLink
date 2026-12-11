import ShortLink from '../models/ShortLink.js';
import { linkAnalytics } from '../services/analyticsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible } from '../utils/query.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const link = await findAccessible(ShortLink, req.valid.params.short_link_id, req.user, {
    allow: (u) => u.role === 'admin', name: 'Short link',
  });
  res.json({ success: true, data: await linkAnalytics(link, req.valid.query) });
});
