import ShortLink from '../models/ShortLink.js';
import LinkVisit from '../models/LinkVisit.js';
import URLSubmission from '../models/URLSubmission.js';
import User from '../models/User.js';
import { createShortLink, currentVerdict, recordVisit } from '../services/shortLinkService.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible, paginate, searchRegex } from '../utils/query.js';
import { logger } from '../utils/logger.js';

const isAdmin = (u) => u.role === 'admin';
const view = (link) => ({ ...link.toObject(), short_url: `${env.baseUrl}/s/${link.short_code}` });
const own = (req) => findAccessible(ShortLink, req.valid.params.id, req.user, { allow: isAdmin, name: 'Short link' });

export const create = asyncHandler(async (req, res) => {
  const { submission_id, custom_alias, expires_at } = req.valid.body;
  const submission = await findAccessible(URLSubmission, submission_id, req.user, { allow: () => false, name: 'URL submission' });
  const link = await createShortLink({ userId: req.user._id, submission, alias: custom_alias, expiresAt: expires_at });
  res.status(201).json({ success: true, data: view(link) });
});

export const list = asyncHandler(async (req, res) => {
  const { search, is_active, ...page } = req.valid.query;
  const filter = isAdmin(req.user) ? {} : { user_id: req.user._id };
  if (is_active) filter.is_active = is_active === 'true';
  if (search) filter.$or = [{ short_code: searchRegex(search) }, { original_url: searchRegex(search) }];
  const result = await paginate(ShortLink, filter, page);
  res.json({ success: true, ...result, data: result.data.map(view) });
});

export const getOne = asyncHandler(async (req, res) => {
  res.json({ success: true, data: view(await own(req)) });
});

export const update = asyncHandler(async (req, res) => {
  const link = await own(req);
  const { is_active, expires_at } = req.valid.body;
  if (is_active !== undefined) link.is_active = is_active;
  if (expires_at !== undefined) link.expires_at = expires_at;
  await link.save();
  res.json({ success: true, data: view(link) });
});

export const remove = asyncHandler(async (req, res) => {
  const link = await own(req);
  await LinkVisit.deleteMany({ short_link_id: link._id });
  await link.deleteOne();
  res.json({ success: true, message: 'Short link deleted' });
});

// Public: GET /s/:short_code. Everything is checked again on every visit.
export const redirect = asyncHandler(async (req, res) => {
  const link = await ShortLink.findOne({ short_code: req.valid.params.short_code });
  if (!link) throw new ApiError(404, 'Short link not found');
  if (!link.is_active) throw new ApiError(410, 'This short link is disabled');
  if (link.expires_at && link.expires_at <= new Date()) throw new ApiError(410, 'This short link has expired');
  const owner = await User.findById(link.user_id);
  if (!owner?.is_active) throw new ApiError(410, 'This short link is no longer available');
  const verdict = await currentVerdict(link.submission_id, link.original_url);
  if (!verdict || verdict.threat_level === 'High Risk' || verdict.threat_level === 'Malicious') {
    throw new ApiError(403, 'Redirect blocked for safety');
  }
  if (!/^https?:\/\//i.test(link.original_url)) throw new ApiError(403, 'Redirect blocked for safety');

  // A tracking failure must not break the redirect, but it is logged.
  if (req.method === 'GET') await recordVisit(link, req.headers).catch((e) => logger.error('Visit tracking failed', e));
  res.set('Cache-Control', 'no-store');
  res.redirect(302, link.original_url);
});
