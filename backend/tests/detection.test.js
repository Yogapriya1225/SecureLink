// npm test  -> checks detection logic. No database needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUrl } from '../services/urlValidationService.js';
import { analyzeWithRules } from '../services/ruleBasedDetectionService.js';
import { combineEvidence } from '../services/urlDetectionService.js';
import { extractFeatures, FEATURE_NAMES } from '../services/mlFeatures.js';

const noIntel = { status: 'not_configured', matches: [] };
const level = (url) => combineEvidence(analyzeWithRules(url), null, noIntel).threat_level;

test('rejects unsafe or broken input', () => {
  for (const bad of ['', 'javascript:alert(1)', 'data:text/html,x', 'ftp://a.com', 'http://', 'not a url', 'localhost']) {
    assert.throws(() => parseUrl(bad), undefined, bad);
  }
});

test('ordinary sites are not flagged', () => {
  for (const url of ['https://example.com', 'https://www.google.com/search?q=login', 'https://accounts.google.com/signin', 'https://pineapple.com', 'github.com/user/repo']) {
    assert.equal(level(url), 'Safe', url);
  }
});

test('a keyword alone is not enough', () => assert.equal(level('https://example.org/login/verify'), 'Safe'));

test('warning signs raise the level', () => {
  assert.equal(level('http://192.168.1.10/login'), 'Suspicious');
  assert.equal(level('http://paypa1.com/'), 'Suspicious');
  assert.equal(level('http://paypal.com@203.0.113.5/verify'), 'Malicious');
  assert.equal(level('http://paypal-secure-login.account-update.tk/signin'), 'Malicious');
  assert.equal(level('https://chtgpt.com.in'), 'Suspicious');
  assert.ok(analyzeWithRules('http://3232235777/').indicators.some((i) => i.code === 'OBFUSCATED_IP'));
});

test('unresolvable DNS raises threat score', () => {
  const rules = analyzeWithRules('https://chtgpt.com.in');
  const result = combineEvidence(rules, null, noIntel, { status: 'unresolvable' });
  assert.equal(result.threat_level, 'Malicious');
  assert.equal(result.threat_score, 80);
  assert.ok(result.detected_indicators.some((i) => i.code === 'UNRESOLVABLE_DOMAIN'));
});

test('ML alone can never produce Malicious', () => {
  const result = combineEvidence({ score: 0, indicators: [] }, { probability: 1, threshold: 0.5 }, noIntel);
  assert.equal(result.threat_level, 'Suspicious');
});

test('a reputation match is Malicious', () => {
  const result = combineEvidence({ score: 0, indicators: [] }, null, { status: 'checked', matches: ['SOCIAL_ENGINEERING'] });
  assert.equal(result.threat_level, 'Malicious');
});

test('feature vector matches the feature names', () => {
  assert.equal(extractFeatures('https://sub.example.co.in/a').length, FEATURE_NAMES.length);
  assert.deepEqual(extractFeatures('https://www.example.com/x'), extractFeatures('example.com'));
});
