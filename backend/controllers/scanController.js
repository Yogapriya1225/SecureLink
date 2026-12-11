import URLSubmission from '../models/URLSubmission.js';
import URLScan from '../models/URLScan.js';
import ThreatAnalysis from '../models/ThreatAnalysis.js';
import { detect } from '../services/urlDetectionService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible, paginate, isStaff } from '../utils/query.js';
import { logger } from '../utils/logger.js';

export const createScan = asyncHandler(async (req, res) => {
  const submission = await findAccessible(URLSubmission, req.valid.params.submission_id, req.user, { name: 'URL submission' });
  const started = Date.now();
  const scan = await URLScan.create({ submission_id: submission._id, user_id: submission.user_id });
  try {
    const result = await detect(submission.original_url);
    const analysis = await ThreatAnalysis.create({
      ...result, url_scan_id: scan._id, user_id: submission.user_id, normalized_url: submission.normalized_url,
    });
    scan.set({ scan_status: 'completed', scan_duration: Date.now() - started });
    submission.status = 'scanned';
    await Promise.all([scan.save(), submission.save()]);
    res.status(201).json({ success: true, scan, analysis });
  } catch (error) {
    logger.error('URL scan failed', error);
    scan.set({ scan_status: 'failed', scan_duration: Date.now() - started });
    submission.status = 'failed';
    await Promise.all([scan.save(), submission.save()]);
    throw new ApiError(error.statusCode || 500, `URL scan failed: ${error.message}`);
  }
});

export const listScans = asyncHandler(async (req, res) => {
  const { scan_status, submission_id, ...page } = req.valid.query;
  const filter = isStaff(req.user) ? {} : { user_id: req.user._id };
  if (scan_status) filter.scan_status = scan_status;
  if (submission_id) filter.submission_id = submission_id;
  res.json({ success: true, ...(await paginate(URLScan, filter, page, { populate: { path: 'submission_id', select: 'normalized_url status' } })) });
});

export const getScan = asyncHandler(async (req, res) => {
  const scan = await findAccessible(URLScan, req.valid.params.id, req.user, { name: 'Scan' });
  await scan.populate('submission_id');
  const analysis = await ThreatAnalysis.findOne({ url_scan_id: scan._id });
  res.json({ success: true, data: scan, analysis });
});
