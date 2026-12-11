// Short link safety rules, code generation and visit recording.
import { UAParser } from 'ua-parser-js';
import ShortLink from '../models/ShortLink.js';
import LinkVisit from '../models/LinkVisit.js';
import URLScan from '../models/URLScan.js';
import ThreatAnalysis from '../models/ThreatAnalysis.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { generateShortCode } from '../utils/generateShortCode.js';

// The verdict that counts: an analyst's latest review of this URL, otherwise the newest scan.
export async function currentVerdict(submissionId, normalizedUrl) {
  const reviewed = await ThreatAnalysis.findOne({ normalized_url: normalizedUrl, reviewed_at: { $ne: null } }).sort({ reviewed_at: -1 });
  if (reviewed) return reviewed;
  const scan = await URLScan.findOne({ submission_id: submissionId, scan_status: 'completed' }).sort({ createdAt: -1 });
  return scan ? ThreatAnalysis.findOne({ url_scan_id: scan._id }) : null;
}

export async function createShortLink({ userId, submission, alias, expiresAt }) {
  const verdict = await currentVerdict(submission._id, submission.normalized_url);
  if (!verdict) throw new ApiError(409, 'Scan this URL before creating a short link');
  if (verdict.threat_level === 'High Risk' || verdict.threat_level === 'Malicious') {
    throw new ApiError(403, 'Short links cannot be created for High Risk URLs');
  }

  const base = { user_id: userId, submission_id: submission._id, original_url: submission.normalized_url, expires_at: expiresAt || null };
  // The unique index is the real guarantee; retry if a random code collides.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await ShortLink.create({ ...base, short_code: alias || generateShortCode() });
    } catch (error) {
      if (error.code !== 11000) throw error;
      if (alias) throw new ApiError(409, 'That alias is already taken');
    }
  }
  throw new ApiError(500, 'Could not generate a unique short code');
}

export function describeVisit(headers) {
  const agent = headers['user-agent'];
  const ua = agent ? new UAParser(agent).getResult() : null;
  let referrer = null;
  try {
    referrer = headers.referer ? new URL(headers.referer).origin : null; // origin only, for privacy
  } catch {
    referrer = null; // malformed header: treat as unknown
  }
  const country = env.trustCountryHeader ? headers['cf-ipcountry'] || headers['cloudfront-viewer-country'] : null;
  let device = null;
  // ua-parser leaves the type empty for desktops, so desktop is only assumed for a known desktop OS.
  if (ua?.device.type) device = ua.device.type;
  else if (/windows|mac os|linux|ubuntu|chrom/i.test(ua?.os.name || '')) device = 'desktop';
  return { referrer, device_type: device, browser: ua?.browser.name || null, country: country || null };
}

export async function recordVisit(link, headers) {
  await Promise.all([
    LinkVisit.create({ short_link_id: link._id, ...describeVisit(headers) }),
    ShortLink.updateOne({ _id: link._id }, { $inc: { click_count: 1 } }),
  ]);
}
