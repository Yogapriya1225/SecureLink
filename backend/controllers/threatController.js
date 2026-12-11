import ThreatAnalysis from '../models/ThreatAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible, paginate, searchRegex, isStaff } from '../utils/query.js';

export const listThreats = asyncHandler(async (req, res) => {
  const { threat_level, reviewed, search, ...page } = req.valid.query;
  const filter = isStaff(req.user) ? {} : { user_id: req.user._id };
  if (threat_level) filter.threat_level = threat_level;
  if (reviewed) filter.reviewed_at = reviewed === 'true' ? { $ne: null } : null;
  if (search) filter.normalized_url = searchRegex(search);
  res.json({ success: true, ...(await paginate(ThreatAnalysis, filter, page)) });
});

export const getThreat = asyncHandler(async (req, res) => {
  const data = await findAccessible(ThreatAnalysis, req.valid.params.id, req.user, { name: 'Threat analysis' });
  await data.populate({ path: 'url_scan_id', populate: { path: 'submission_id' } });
  res.json({ success: true, data });
});

// Analyst/admin review. The automatic score and indicators are kept as evidence.
export const reviewThreat = asyncHandler(async (req, res) => {
  const data = await ThreatAnalysis.findById(req.valid.params.id);
  if (!data) throw new ApiError(404, 'Threat analysis not found');
  const { threat_level, review_note } = req.valid.body;
  data.set({ threat_level, review_note, reviewed_by: req.user._id, reviewed_at: new Date() });
  await data.save();
  res.json({ success: true, data });
});
