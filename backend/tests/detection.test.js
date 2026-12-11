// npm test  -> checks detection logic. No database or network needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUrl } from '../services/urlValidationService.js';
import { analyzeWithRules } from '../services/ruleBasedDetectionService.js';
import { combineEvidence } from '../services/urlDetectionService.js';
import { extractFeatures, FEATURE_NAMES } from '../services/mlFeatures.js';
import { validateGeminiPayload } from '../services/geminiAnalysisService.js';

const noIntel = { status: 'not_configured', matches: [] };
const resolvedDomain = { status: 'resolved', resolved: true, registrar_age_days: 365, note: 'Domain resolves in DNS' };
const level = (url) => combineEvidence(analyzeWithRules(url), null, noIntel, resolvedDomain).threat_level;

test('rejects unsafe or broken input', () => {
  for (const bad of ['', 'javascript:alert(1)', 'data:text/html,x', 'ftp://a.com', 'http://', 'not a url', 'localhost']) {
    assert.throws(() => parseUrl(bad), undefined, bad);
  }
});

test('ordinary sites are classified as Low Risk', () => {
  for (const url of ['https://example.com', 'https://www.google.com/search?q=login', 'https://accounts.google.com/signin', 'https://pineapple.com', 'github.com/user/repo']) {
    assert.equal(level(url), 'Low Risk', url);
  }
});

test('a keyword alone is not enough to flag a URL', () => {
  assert.equal(level('https://example.org/login/verify'), 'Low Risk');
});

test('newly created legitimate domain is not marked High Risk', () => {
  const result = combineEvidence(
    analyzeWithRules('https://fresh-startup-app.com/'),
    { probability: 0.1, threshold: 0.5 },
    noIntel,
    { status: 'resolved', resolved: true, registrar_age_days: 5, note: 'Registered 5 days ago' }
  );
  assert.equal(result.threat_level, 'Low Risk');
  assert.equal(result.ml_prediction.available, true);
  assert.equal(result.ml_prediction.confidence, 0.9);
});

test('warning signs raise the risk level appropriately', () => {
  assert.equal(level('http://192.168.1.10/login'), 'Medium Risk');
  assert.equal(level('http://paypa1.com/'), 'Medium Risk');
  assert.equal(level('https://chtgpt.com.in'), 'Medium Risk');
  assert.equal(level('https://rnicrosoft-support.com/'), 'Medium Risk');
  assert.equal(level('http://paypal.com@203.0.113.5/verify'), 'High Risk');
  assert.equal(level('http://paypal-secure-login.account-update.tk/signin'), 'High Risk');
  assert.ok(analyzeWithRules('http://3232235777/').indicators.some((i) => i.code === 'OBFUSCATED_IP'));
  assert.ok(analyzeWithRules('https://аpple.com/').indicators.some((i) => i.code === 'HOMOGLYPH_CHAR'));
});

test('unresolvable DNS raises threat score and combines with typosquatting', () => {
  const rules = analyzeWithRules('https://chtgpt.com.in');
  const result = combineEvidence(rules, null, noIntel, {
    status: 'unresolvable', resolved: false, registrar_age_days: null, note: 'Domain does not resolve in DNS',
  });
  assert.equal(result.threat_level, 'High Risk');
  assert.equal(result.threat_score, 80);
  assert.ok(result.detected_indicators.some((i) => i.code === 'UNRESOLVABLE_DOMAIN'));
});

test('insufficient evidence produces Unknown without defaulting to Low Risk or High Risk', () => {
  const rules = analyzeWithRules('https://brandnewsite-check.example/');
  const result = combineEvidence(rules, null, noIntel, {
    status: 'unavailable', resolved: null, registrar_age_days: null, note: 'DNS lookup could not be reached',
  });
  assert.equal(result.threat_level, 'Unknown');
});

test('ML alone and Gemini alone can never produce High Risk', () => {
  const mlOnly = combineEvidence(
    { score: 0, indicators: [] },
    { probability: 1, threshold: 0.5 },
    noIntel,
    resolvedDomain
  );
  assert.equal(mlOnly.threat_level, 'Medium Risk');

  const geminiOnly = combineEvidence(
    { score: 0, indicators: [] },
    null,
    noIntel,
    resolvedDomain,
    {
      status: 'analyzed',
      assessment: 'confirmed_malicious_evidence',
      suspicious_indicators: ['Example warning'],
      legitimate_indicators: [],
      reasoning_summary: 'Suspicious pattern',
      recommended_action: 'Avoid link',
      model: 'gemini-3.5-flash-lite',
    }
  );
  assert.equal(geminiOnly.threat_level, 'Low Risk');
  assert.equal(geminiOnly.threat_score, 20);
});

test('a reputation match is High Risk', () => {
  const result = combineEvidence({ score: 0, indicators: [] }, null, { status: 'checked', matches: ['SOCIAL_ENGINEERING'] }, resolvedDomain);
  assert.equal(result.threat_level, 'High Risk');
  assert.equal(result.threat_score, 100);
});

test('Gemini payload validation rejects malformed JSON and accepts valid structure', () => {
  assert.throws(() => validateGeminiPayload('{bad json'));
  assert.throws(() => validateGeminiPayload({ assessment: 'invalid_enum' }));
  const valid = validateGeminiPayload({
    assessment: 'suspicious_characteristics',
    suspicious_indicators: ['Misleading brand spelling'],
    legitimate_indicators: ['Uses HTTPS'],
    reasoning_summary: 'The hostname resembles a known brand.',
    recommended_action: 'Do not enter credentials.',
  });
  assert.equal(valid.assessment, 'suspicious_characteristics');
});

test('feature vector matches the feature names', () => {
  assert.equal(extractFeatures('https://sub.example.co.in/a').length, FEATURE_NAMES.length);
  assert.deepEqual(extractFeatures('https://www.example.com/x'), extractFeatures('example.com'));
});
