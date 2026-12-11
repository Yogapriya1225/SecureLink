// All request validation rules in one place. z.strictObject rejects unknown fields.
import { z } from 'zod';
import { objectId, pageQuery } from '../middlewares/validateMiddleware.js';
import { SUBMISSION_TYPES, SUBMISSION_STATUS } from '../models/URLSubmission.js';
import { THREAT_LEVELS } from '../models/ThreatAnalysis.js';
import { REPORT_TYPES } from '../models/SecurityReport.js';
import { ROLES } from '../models/User.js';

const name = z.string().trim().min(2).max(80);
const email = z.string().trim().toLowerCase().pipe(z.email());
// bcrypt only reads the first 72 bytes, so longer passwords are refused.
export const password = z.string().min(8)
  .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long')
  .refine((p) => /[a-z]/i.test(p) && /\d/.test(p), 'Password needs at least one letter and one number');
const flag = z.enum(['true', 'false']);
const search = z.string().trim().max(100).optional();
const futureDate = z.iso.datetime({ offset: true }).transform((v) => new Date(v)).refine((d) => d > new Date(), 'Must be in the future');
const reserved = ['api', 'admin', 'login', 'register', 'docs', 'health', 'static'];

export const register = z.strictObject({ name, email, password });
export const login = z.strictObject({ email, password: z.string().min(1).max(200) });
export const profile = z.strictObject({
  name: name.optional(),
  phone: z.string().trim().regex(/^[+\d\s()-]{0,20}$/, 'Invalid phone number').optional(),
  organization: z.string().trim().max(100).optional(),
  designation: z.string().trim().max(100).optional(),
});
export const createUrl = z.strictObject({ url: z.string().min(1).max(2048), submission_type: z.enum(SUBMISSION_TYPES).default('manual') });
export const updateUrl = z.strictObject({ submission_type: z.enum(SUBMISSION_TYPES) });
export const listUrls = z.object({ ...pageQuery, search, status: z.enum(SUBMISSION_STATUS).optional(), submission_type: z.enum(SUBMISSION_TYPES).optional(), user_id: objectId.optional() });
export const listScans = z.object({ ...pageQuery, scan_status: z.enum(['running', 'completed', 'failed']).optional(), submission_id: objectId.optional() });
export const listThreats = z.object({ ...pageQuery, search, threat_level: z.enum(THREAT_LEVELS).optional(), reviewed: flag.optional() });
export const reviewThreat = z.strictObject({ threat_level: z.enum(THREAT_LEVELS), review_note: z.string().trim().max(1000).default('') });
export const createLink = z.strictObject({
  submission_id: objectId,
  custom_alias: z.string().regex(/^[A-Za-z0-9_-]{4,30}$/, '4-30 letters, numbers, - or _').refine((a) => !reserved.includes(a.toLowerCase()), 'Alias is reserved').optional(),
  expires_at: futureDate.optional(),
});
export const updateLink = z.strictObject({ is_active: z.boolean().optional(), expires_at: futureDate.nullable().optional() })
  .refine((b) => Object.keys(b).length > 0, 'Nothing to update');
export const listLinks = z.object({ ...pageQuery, search, is_active: flag.optional() });
export const shortCode = z.object({ short_code: z.string().regex(/^[A-Za-z0-9_-]{4,30}$/, 'Invalid short code') });
export const linkIdParam = z.object({ short_link_id: objectId });
export const submissionIdParam = z.object({ submission_id: objectId });
export const analytics = z.object({ ...pageQuery, days: z.coerce.number().int().min(1).max(365).default(30) });
export const createReport = z.strictObject({ threat_analysis_id: objectId, report_title: z.string().trim().min(3).max(150), report_type: z.enum(REPORT_TYPES).default('detailed') });
export const updateReport = z.strictObject({ report_title: z.string().trim().min(3).max(150) });
export const listReports = z.object({ ...pageQuery, search, report_type: z.enum(REPORT_TYPES).optional() });
export const listUsers = z.object({ ...pageQuery, search, role: z.enum(ROLES).optional(), is_active: flag.optional() });
export const page = z.object(pageQuery);
export const updateUser = z.strictObject({ role: z.enum(ROLES).optional(), is_active: z.boolean().optional() })
  .refine((b) => Object.keys(b).length > 0, 'Nothing to update');
