// Regenerates the Postman collection:  node docs/generate.mjs
import fs from 'node:fs';
import { endpoints, roleScenarios } from './openapi.js';

const save = {
  'POST /api/auth/register': "pm.collectionVariables.set('token', pm.response.json().token)",
  'POST /api/auth/login': "pm.collectionVariables.set('token', pm.response.json().token)",
  'POST /api/urls': "pm.collectionVariables.set('submission_id', pm.response.json().data._id)",
  'POST /api/scans/{submission_id}': "pm.collectionVariables.set('analysis_id', pm.response.json().analysis._id); pm.collectionVariables.set('scan_id', pm.response.json().scan._id)",
  'POST /api/short-links': "pm.collectionVariables.set('short_link_id', pm.response.json().data._id); pm.collectionVariables.set('short_code', pm.response.json().data.short_code)",
  'POST /api/reports': "pm.collectionVariables.set('report_id', pm.response.json().data._id)",
};
const idFor = { urls: 'submission_id', scans: 'scan_id', threats: 'analysis_id', 'short-links': 'short_link_id', reports: 'report_id', admin: 'user_id' };

const folders = {};
for (const [method, path, tag, summary, , body] of endpoints) {
  let url = path.replace('{id}', path.includes('/admin/threats') ? '{{analysis_id}}' : `{{${idFor[path.split('/')[2]]}}}`).replace(/\{(\w+)\}(?!\})/g, (m, n, i, s) => (s[i - 1] === '{' ? m : `{{${n}}}`));
  const item = {
    name: `${method} ${path} - ${summary}`,
    request: {
      method,
      url: `{{baseUrl}}${url}`,
      header: body ? [{ key: 'Content-Type', value: 'application/json' }] : [],
      ...(body && { body: { mode: 'raw', raw: JSON.stringify(body, null, 2).replace('<submission_id>', '{{submission_id}}').replace('<analysis_id>', '{{analysis_id}}'), options: { raw: { language: 'json' } } } }),
    },
  };
  const script = save[`${method} ${path}`];
  if (script) item.event = [{ listen: 'test', script: { exec: [`if (pm.response.code < 300) { ${script} }`] } }];
  (folders[tag] ||= []).push(item);
}
folders.Profile.push({ name: 'PUT /api/profile - upload image', request: { method: 'PUT', url: '{{baseUrl}}/api/profile', header: [], body: { mode: 'formdata', formdata: [{ key: 'profile_image', type: 'file', src: [] }] } } });

const vars = ['token', 'submission_id', 'scan_id', 'analysis_id', 'short_link_id', 'short_code', 'report_id', 'user_id'];
const collection = {
  info: { name: 'SecureLink API', description: roleScenarios, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{token}}', type: 'string' }] },
  variable: [{ key: 'baseUrl', value: 'http://localhost:5000' }, ...vars.map((key) => ({ key, value: '' }))],
  item: Object.entries(folders).map(([name, item]) => ({ name, item })),
};
fs.writeFileSync(new URL('./SecureLink.postman_collection.json', import.meta.url), JSON.stringify(collection, null, 2));
console.log(`Postman collection written (${endpoints.length + 1} requests)`);
