// End-to-end API check against a RUNNING server and your real database:
//   terminal 1: npm run dev        terminal 2: npm run test:api
// Needs the admin from "npm run seed:admin". Use a development database only:
// it creates test accounts (deactivated at the end) and an analyst review record.
import dotenv from 'dotenv';
dotenv.config({ quiet: true });

const BASE = process.env.TEST_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
const stamp = Date.now();
const secret = `Test-${stamp}`;
let passed = 0;
let failed = 0;

async function call(method, path, { token, body, form } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: 'manual',
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
    body: form || (body && JSON.stringify(body)),
  });
  const type = res.headers.get('content-type') || '';
  const data = type.includes('json') ? await res.json() : await res.arrayBuffer();
  return { status: res.status, data, headers: res.headers };
}

async function check(label, expected, method, path, options) {
  const res = await call(method, path, options);
  if (res.status === expected) passed += 1;
  else failed += 1;
  console.log(`${res.status === expected ? 'PASS' : 'FAIL'}  ${label} -> ${res.status}${res.status === expected ? '' : ` (expected ${expected}) ${res.data.message || ''} ${JSON.stringify(res.data.errors || '')}`}`);
  return res.data;
}

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  await check('health', 200, 'GET', '/api/health');
  const admin = (await check('admin login', 200, 'POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })).token;
  if (!admin) throw new Error('Admin login failed. Run npm run seed:admin first.');

  const a = await check('register user', 201, 'POST', '/api/auth/register', { body: { name: 'Test User', email: `user${stamp}@example.com`, password: secret } });
  const b = await check('register second user', 201, 'POST', '/api/auth/register', { body: { name: 'Other User', email: `other${stamp}@example.com`, password: secret } });
  const user = a.token;
  await check('register as admin is refused', 400, 'POST', '/api/auth/register', { body: { name: 'Bad', email: `bad${stamp}@example.com`, password: secret, role: 'admin' } });
  await check('operator injection refused', 400, 'POST', '/api/auth/login', { body: { email: { $ne: null }, password: 'x' } });
  await check('wrong password', 401, 'POST', '/api/auth/login', { body: { email: `user${stamp}@example.com`, password: 'nope' } });
  await check('me', 200, 'GET', '/api/auth/me', { token: user });
  await check('no token', 401, 'GET', '/api/urls');

  await check('get profile', 200, 'GET', '/api/profile', { token: user });
  await check('update profile', 200, 'PUT', '/api/profile', { token: user, body: { organization: 'College', phone: '+91 90000 00000' } });
  const fake = new FormData();
  fake.append('profile_image', new Blob(['not an image'], { type: 'image/png' }), 'x.png');
  await check('fake image refused', 415, 'PUT', '/api/profile', { token: user, form: fake });

  const submit = async (url) => (await check(`submit ${url}`, 201, 'POST', '/api/urls', { token: user, body: { url } })).data;
  const good = await submit('https://example.com/');
  const bad = await submit('http://paypal.secure-login.verify.192-example.tk/account?redirect=http://evil.example');
  await check('javascript: URL refused', 400, 'POST', '/api/urls', { token: user, body: { url: 'javascript:alert(1)' } });
  await check('list urls', 200, 'GET', '/api/urls?search=example&limit=5', { token: user });
  await check('get url', 200, 'GET', `/api/urls/${good._id}`, { token: user });
  await check('update url', 200, 'PUT', `/api/urls/${good._id}`, { token: user, body: { submission_type: 'email' } });
  await check('other user cannot see it', 404, 'GET', `/api/urls/${good._id}`, { token: b.token });

  await check('short link before scan refused', 409, 'POST', '/api/short-links', { token: user, body: { submission_id: good._id } });
  const goodScan = await check('scan safe url', 201, 'POST', `/api/scans/${good._id}`, { token: user });
  const badScan = await check('scan bad url', 201, 'POST', `/api/scans/${bad._id}`, { token: user });
  console.log(`      verdicts: ${goodScan.analysis?.threat_level} / ${badScan.analysis?.threat_level}`);
  await check('list scans', 200, 'GET', '/api/scans', { token: user });
  await check('get scan', 200, 'GET', `/api/scans/${goodScan.scan._id}`, { token: user });
  await check('list threats', 200, 'GET', '/api/threats', { token: user });
  await check('get threat', 200, 'GET', `/api/threats/${goodScan.analysis._id}`, { token: user });
  await check('user cannot review', 403, 'PATCH', `/api/threats/${goodScan.analysis._id}`, { token: user, body: { threat_level: 'Low Risk' } });
  await check('high risk short link refused', 403, 'POST', '/api/short-links', { token: user, body: { submission_id: bad._id } });

  const alias = `t${stamp}`;
  const link = (await check('create short link', 201, 'POST', '/api/short-links', { token: user, body: { submission_id: good._id, custom_alias: alias } })).data;
  await check('duplicate alias', 409, 'POST', '/api/short-links', { token: user, body: { submission_id: good._id, custom_alias: alias } });
  await check('list links', 200, 'GET', '/api/short-links', { token: user });
  await check('get link', 200, 'GET', `/api/short-links/${link._id}`, { token: user });
  await check('other user cannot edit link', 404, 'PATCH', `/api/short-links/${link._id}`, { token: b.token, body: { is_active: false } });
  await check('redirect', 302, 'GET', `/s/${alias}`);
  await check('disable link', 200, 'PATCH', `/api/short-links/${link._id}`, { token: user, body: { is_active: false } });
  await check('disabled link', 410, 'GET', `/s/${alias}`);
  await check('enable link', 200, 'PATCH', `/api/short-links/${link._id}`, { token: user, body: { is_active: true } });
  const stats = await check('analytics', 200, 'GET', `/api/analytics/${link._id}`, { token: user });
  console.log(`      total clicks: ${stats.data?.total_clicks}`);

  const analystEmail = `analyst${stamp}@example.com`;
  const analystUser = (await check('admin creates analyst', 201, 'POST', '/api/admin/analysts', { token: admin, body: { name: 'Analyst', email: analystEmail, password: secret } })).data;
  const analyst = (await check('analyst login', 200, 'POST', '/api/auth/login', { body: { email: analystEmail, password: secret } })).token;

  if (process.env.CLOUDINARY_CLOUD_NAME) {
    const report = (await check('create report', 201, 'POST', '/api/reports', { token: user, body: { threat_analysis_id: goodScan.analysis._id, report_title: 'Smoke report' } })).data;
    await check('list reports', 200, 'GET', '/api/reports', { token: user });
    await check('analyst reads report', 200, 'GET', `/api/reports/${report._id}`, { token: analyst });
    await check('download PDF', 200, 'GET', `/api/reports/${report._id}/download`, { token: user });
    await check('rename report', 200, 'PATCH', `/api/reports/${report._id}`, { token: user, body: { report_title: 'Renamed report' } });
    await check('delete report', 200, 'DELETE', `/api/reports/${report._id}`, { token: user });
  } else {
    console.log('SKIP  report PDF tests (Cloudinary not configured)');
    await check('list reports', 200, 'GET', '/api/reports', { token: user });
  }

  await check('analyst marks High Risk', 200, 'PATCH', `/api/threats/${goodScan.analysis._id}`, { token: analyst, body: { threat_level: 'High Risk', review_note: 'smoke test' } });
  await check('redirect now blocked', 403, 'GET', `/s/${alias}`);
  await check('analyst restores Low Risk', 200, 'PATCH', `/api/admin/threats/${goodScan.analysis._id}`, { token: admin, body: { threat_level: 'Low Risk' } });

  await check('user blocked from admin', 403, 'GET', '/api/admin/users', { token: user });
  await check('analyst blocked from admin', 403, 'GET', '/api/admin/statistics', { token: analyst });
  for (const path of ['users?search=test', `users/${a.user._id}`, 'analysts', 'submissions', 'threats', 'statistics']) {
    await check(`admin ${path}`, 200, 'GET', `/api/admin/${path}`, { token: admin });
  }

  await check('delete link', 200, 'DELETE', `/api/short-links/${link._id}`, { token: user });
  await check('delete safe url', 200, 'DELETE', `/api/urls/${good._id}`, { token: user });
  await check('delete bad url', 200, 'DELETE', `/api/urls/${bad._id}`, { token: user });
  await check('logout', 200, 'POST', '/api/auth/logout', { token: user });
  await check('old token rejected', 401, 'GET', '/api/auth/me', { token: user });
  for (const id of [a.user._id, b.user._id, analystUser._id]) {
    await check('deactivate test account', 200, 'PATCH', `/api/admin/users/${id}`, { token: admin, body: { is_active: false } });
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}

main().catch((error) => { console.error('[ERROR]', error.cause?.message || error.message); process.exit(1); });
