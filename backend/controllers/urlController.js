import URLSubmission from '../models/URLSubmission.js';
import { parseUrl } from '../services/urlValidationService.js';
import { deleteSubmissionCascade } from '../services/cleanupService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible, paginate, searchRegex, isStaff } from '../utils/query.js';

const isAdmin = (u) => u.role === 'admin';

export const createUrl = asyncHandler(async (req, res) => {
  const { url, submission_type } = req.valid.body;
  const { raw, normalized } = parseUrl(url);
  const submission = await URLSubmission.create({
    user_id: req.user._id, original_url: raw, normalized_url: normalized, submission_type,
  });
  res.status(201).json({ success: true, data: submission });
});

// Users see their own; analysts and admins see all.
export const listUrls = asyncHandler(async (req, res) => {
  const { search, status, submission_type, user_id, ...page } = req.valid.query;
  const filter = {};
  if (!isStaff(req.user)) filter.user_id = req.user._id;
  else if (user_id) filter.user_id = user_id;
  if (status) filter.status = status;
  if (submission_type) filter.submission_type = submission_type;
  if (search) filter.normalized_url = searchRegex(search);
  res.json({ success: true, ...(await paginate(URLSubmission, filter, page)) });
});

export const getUrl = asyncHandler(async (req, res) => {
  const data = await findAccessible(URLSubmission, req.valid.params.id, req.user, { name: 'URL submission' });
  res.json({ success: true, data });
});

// The URL itself cannot be edited, otherwise old scan results would describe a different URL.
export const updateUrl = asyncHandler(async (req, res) => {
  const data = await findAccessible(URLSubmission, req.valid.params.id, req.user, { allow: isAdmin, name: 'URL submission' });
  data.submission_type = req.valid.body.submission_type;
  await data.save();
  res.json({ success: true, data });
});

export const deleteUrl = asyncHandler(async (req, res) => {
  const data = await findAccessible(URLSubmission, req.valid.params.id, req.user, { allow: isAdmin, name: 'URL submission' });
  await deleteSubmissionCascade(data);
  res.json({ success: true, message: 'Submission and related records deleted' });
});
