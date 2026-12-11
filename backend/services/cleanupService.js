// Deletes everything that belongs to a URL submission.
import URLScan from '../models/URLScan.js';
import ThreatAnalysis from '../models/ThreatAnalysis.js';
import ShortLink from '../models/ShortLink.js';
import LinkVisit from '../models/LinkVisit.js';
import SecurityReport from '../models/SecurityReport.js';
import { deleteAsset } from '../config/cloudinary.js';

export async function deleteSubmissionCascade(submission) {
  const scanIds = (await URLScan.find({ submission_id: submission._id }).select('_id')).map((s) => s._id);
  // Analyst-reviewed verdicts are kept, so deleting a submission cannot erase a "Malicious" ruling.
  const analyses = await ThreatAnalysis.find({ url_scan_id: { $in: scanIds } }).select('_id reviewed_at');
  const reports = await SecurityReport.find({ threat_analysis_id: { $in: analyses.map((a) => a._id) } });
  await Promise.all(reports.map((r) => deleteAsset(r.report_file_id, { resource_type: 'raw', type: 'private' })));
  await SecurityReport.deleteMany({ _id: { $in: reports.map((r) => r._id) } });
  await ThreatAnalysis.deleteMany({ _id: { $in: analyses.filter((a) => !a.reviewed_at).map((a) => a._id) } });
  await URLScan.deleteMany({ submission_id: submission._id });
  const links = await ShortLink.find({ submission_id: submission._id }).select('_id');
  await LinkVisit.deleteMany({ short_link_id: { $in: links.map((l) => l._id) } });
  await ShortLink.deleteMany({ submission_id: submission._id });
  await submission.deleteOne();
}
