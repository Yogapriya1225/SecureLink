// OpenAPI description shown at /api/docs. Also the source for the Postman collection.
export const roleScenarios = [
  'Authentication: call Login, then send "Authorization: Bearer <token>" (Postman saves the token automatically).',
  'USER: register -> submit URL -> scan -> short link -> open /s/code -> analytics -> report. PATCH /api/threats and /api/admin return 403.',
  'ANALYST (created by admin): sees all submissions, threats and reports; can PATCH /api/threats/:id; /api/admin returns 403.',
  'ADMIN (npm run seed:admin): manages users, analysts and classifications, and reads statistics.',
].join('\n\n');

const pass = 'ExamplePass123';
const person = { name: 'Asha', email: 'asha@example.com', password: pass };
const user = { _id: '665f1c2e9b1e8a0012a1b2c3', name: 'Asha', email: 'asha@example.com', role: 'user', is_active: true };
const ok = (data) => ({ success: true, data });
const list = { success: true, data: [], pagination: { page: 1, limit: 10, total: 0, pages: 0 } };
const analysis = { threat_level: 'Suspicious', threat_score: 43, detected_indicators: [{ code: 'IP_HOSTNAME', weight: 35, source: 'rules', description: 'An IP address is used instead of a domain name' }], analysis_summary: '2 warning sign(s) found. Classified as Suspicious; treat with caution.', detection_method: 'rule-based' };

// [method, path, group, summary, access, requestBody, successExample, successStatus]
export const endpoints = [
  ['GET', '/api/health', 'Health', 'Server and database status', 'public', null, { success: true, message: 'SecureLink backend is running', database: 'connected' }],
  ['POST', '/api/auth/register', 'Auth', 'Register a normal user', 'public', person, { success: true, token: '<jwt>', user }, 201],
  ['POST', '/api/auth/login', 'Auth', 'Log in', 'public', { email: person.email, password: pass }, { success: true, token: '<jwt>', user }],
  ['POST', '/api/auth/logout', 'Auth', 'Invalidate all tokens', 'user', null, { success: true, message: 'Logged out. Previously issued tokens are now invalid.' }],
  ['GET', '/api/auth/me', 'Auth', 'Current user', 'user', null, { success: true, user, profile: {} }],
  ['GET', '/api/profile', 'Profile', 'View profile', 'user', null, { success: true, user, profile: {} }],
  ['PUT', '/api/profile', 'Profile', 'Update profile', 'user', { phone: '+91 90000 00000', organization: 'My College', designation: 'Student' }, { success: true, user, profile: {} }],
  ['POST', '/api/urls', 'URLs', 'Submit a URL', 'user', { url: 'https://example.com', submission_type: 'manual' }, ok({ original_url: 'https://example.com', normalized_url: 'https://example.com/', status: 'pending' }), 201],
  ['GET', '/api/urls', 'URLs', 'History (page, limit, search, status)', 'user', null, list],
  ['GET', '/api/urls/{id}', 'URLs', 'One submission', 'user', null, ok({})],
  ['PUT', '/api/urls/{id}', 'URLs', 'Change submission type', 'owner/admin', { submission_type: 'email' }, ok({})],
  ['DELETE', '/api/urls/{id}', 'URLs', 'Delete with related records', 'owner/admin', null, { success: true, message: 'Submission and related records deleted' }],
  ['POST', '/api/scans/{submission_id}', 'Scans', 'Scan a submission', 'user', null, { success: true, scan: { scan_status: 'completed' }, analysis }, 201],
  ['GET', '/api/scans', 'Scans', 'List scans', 'user', null, list],
  ['GET', '/api/scans/{id}', 'Scans', 'One scan with result', 'user', null, { success: true, data: {}, analysis }],
  ['GET', '/api/threats', 'Threats', 'List (threat_level, reviewed, search)', 'user', null, list],
  ['GET', '/api/threats/{id}', 'Threats', 'One analysis', 'user', null, ok(analysis)],
  ['PATCH', '/api/threats/{id}', 'Threats', 'Review classification', 'analyst/admin', { threat_level: 'Malicious', review_note: 'Confirmed phishing page report' }, ok(analysis)],
  ['POST', '/api/short-links', 'Short links', 'Create (optional custom_alias, expires_at)', 'user', { submission_id: '<submission_id>' }, ok({ short_code: 'k7Qm2xP', short_url: 'http://localhost:5000/s/k7Qm2xP' }), 201],
  ['GET', '/api/short-links', 'Short links', 'List', 'user', null, list],
  ['GET', '/api/short-links/{id}', 'Short links', 'One link', 'owner/admin', null, ok({})],
  ['PATCH', '/api/short-links/{id}', 'Short links', 'Enable, disable, change expiry', 'owner/admin', { is_active: false }, ok({})],
  ['DELETE', '/api/short-links/{id}', 'Short links', 'Delete', 'owner/admin', null, { success: true, message: 'Short link deleted' }],
  ['GET', '/s/{short_code}', 'Short links', 'Redirect (302)', 'public', null, null, 302],
  ['GET', '/api/analytics/{short_link_id}', 'Analytics', 'Clicks and breakdowns (days, page)', 'owner/admin', null, ok({ total_clicks: 0, browsers: [], clicks_by_date: [] })],
  ['POST', '/api/reports', 'Reports', 'Generate PDF report', 'user', { threat_analysis_id: '<analysis_id>', report_title: 'Weekly check', report_type: 'detailed' }, ok({}), 201],
  ['GET', '/api/reports', 'Reports', 'History', 'user', null, list],
  ['GET', '/api/reports/{id}', 'Reports', 'One report', 'owner/staff', null, ok({})],
  ['GET', '/api/reports/{id}/download', 'Reports', 'Download PDF', 'owner/staff', null, null],
  ['PATCH', '/api/reports/{id}', 'Reports', 'Rename', 'owner/admin', { report_title: 'New title' }, ok({})],
  ['DELETE', '/api/reports/{id}', 'Reports', 'Delete', 'owner/admin', null, { success: true, message: 'Report deleted' }],
  ['GET', '/api/admin/users', 'Admin', 'List users (role, search)', 'admin', null, list],
  ['GET', '/api/admin/users/{id}', 'Admin', 'One user', 'admin', null, ok(user)],
  ['PATCH', '/api/admin/users/{id}', 'Admin', 'Change role or status', 'admin', { role: 'analyst', is_active: true }, ok(user)],
  ['GET', '/api/admin/analysts', 'Admin', 'List analysts', 'admin', null, list],
  ['POST', '/api/admin/analysts', 'Admin', 'Create analyst', 'admin', { name: 'Ravi', email: 'ravi@example.com', password: pass }, ok(user), 201],
  ['GET', '/api/admin/submissions', 'Admin', 'All submissions', 'admin', null, list],
  ['GET', '/api/admin/threats', 'Admin', 'All analyses', 'admin', null, list],
  ['PATCH', '/api/admin/threats/{id}', 'Admin', 'Manage classification', 'admin', { threat_level: 'Safe', review_note: 'False positive' }, ok(analysis)],
  ['GET', '/api/admin/statistics', 'Admin', 'Application statistics', 'admin', null, ok({ users: 0, submissions: 0, scans: 0 })],
];

const json = (example) => ({ content: { 'application/json': { example } } });
const paths = {};
for (const [method, path, tag, summary, access, body, example, status = 200] of endpoints) {
  const errors = access === 'public' ? {} : {
    401: { description: 'Not authenticated', ...json({ success: false, message: 'Authentication token missing' }) },
    403: { description: 'Not allowed', ...json({ success: false, message: 'You do not have permission for this action' }) },
  };
  (paths[path] ||= {})[method.toLowerCase()] = {
    tags: [tag], summary: `${summary} [${access}]`,
    security: access === 'public' ? [] : [{ bearerAuth: [] }],
    parameters: [...path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: 'string' } })),
    ...(body && { requestBody: { required: true, ...json(body) } }),
    responses: {
      [status]: { description: 'Success', ...(example && json(example)) },
      400: { description: 'Validation error', ...json({ success: false, message: 'Validation failed', errors: [{ field: 'email', message: 'Invalid email address' }] }) },
      ...errors,
      404: { description: 'Not found', ...json({ success: false, message: 'Record not found' }) },
    },
  };
}

export const openapi = {
  openapi: '3.0.3',
  info: { title: 'SecureLink API', version: '1.0.0', description: `${roleScenarios}\n\nExample responses are shortened illustrations.` },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths,
};
