// Combines rules + DNS check + ML + threat intelligence into one verdict.
import dns from 'node:dns';
import { Resolver } from 'node:dns/promises';
import { env } from '../config/env.js';
import { analyzeWithRules, isIpHost } from './ruleBasedDetectionService.js';
import { predictPhishing } from './mlDetectionService.js';
import { checkReputation } from './threatIntelligenceService.js';
import { parseUrl } from './urlValidationService.js';

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];
const DNS_MISSING_CODES = new Set(['ENOTFOUND', 'ENODATA']);

export async function checkDns(input) {
  const host = parseUrl(input).url.hostname.replace(/\.$/, '');
  if (!host || isIpHost(host)) return { status: 'skipped' };

  const resolver = new Resolver({ timeout: 2500, tries: 1 });
  const systemServers = dns.getServers();
  if (!systemServers.length || systemServers.every((s) => s === '127.0.0.1' || s === '::1')) {
    resolver.setServers(FALLBACK_DNS_SERVERS);
  }

  try {
    await Promise.any([resolver.resolve4(host), resolver.resolve6(host)]);
    return { status: 'resolved' };
  } catch (error) {
    const errors = error instanceof AggregateError ? error.errors : [error];
    if (errors.every((e) => DNS_MISSING_CODES.has(e?.code))) return { status: 'unresolvable' };
    return { status: 'unavailable' };
  }
}

export const levelFor = (score) =>
  score >= env.thresholds.malicious ? 'Malicious' : score >= env.thresholds.suspicious ? 'Suspicious' : 'Safe';

export function combineEvidence(rules, ml, intel, dnsInfo = { status: 'skipped' }) {
  const indicators = [...rules.indicators];
  const methods = ['rule-based'];
  let score = rules.score;

  if (dnsInfo.status === 'resolved' || dnsInfo.status === 'unresolvable') {
    methods.push('dns');
    if (dnsInfo.status === 'unresolvable') {
      score += 35;
      indicators.push({ code: 'UNRESOLVABLE_DOMAIN', weight: 35, source: 'dns', description: 'Domain does not resolve in DNS' });
    }
  }
  if (ml) {
    methods.push('machine-learning');
    if (ml.probability >= ml.threshold) {
      // ML adds at most 35 points, so the model alone cannot label a URL Malicious.
      const weight = Math.round(35 * ml.probability);
      score += weight;
      indicators.push({ code: 'ML_PHISHING', weight, source: 'ml', description: `Model estimates phishing probability ${(ml.probability * 100).toFixed(1)}%` });
    }
  }
  if (intel.status === 'checked') {
    methods.push('threat-intelligence');
    if (intel.matches.length) {
      score = 100;
      indicators.push({ code: 'REPUTATION_MATCH', weight: 100, source: 'google-safe-browsing', description: `Listed by Google Safe Browsing: ${intel.matches.join(', ')}` });
    }
  }

  score = Math.min(100, score);
  const level = levelFor(score);
  let summary = level === 'Safe'
    ? 'No strong warning signs were found. This does NOT guarantee that the URL is safe.'
    : `${indicators.length} warning sign(s) found. Classified as ${level}; treat with caution.`;
  if (intel.status === 'unavailable') summary += ' The reputation service could not be reached for this scan.';

  return {
    threat_level: level,
    threat_score: score,
    detected_indicators: indicators,
    analysis_summary: summary,
    detection_method: methods.join('+'),
  };
}

export async function detect(url) {
  const rules = analyzeWithRules(url);
  const [intel, dnsInfo] = await Promise.all([checkReputation(url), checkDns(url)]);
  return combineEvidence(rules, predictPhishing(url), intel, dnsInfo);
}
