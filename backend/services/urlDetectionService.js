// Combines rule-based analysis + domain intelligence + ML + threat intelligence + Gemini AI.
import dns from 'node:dns';
import { Resolver } from 'node:dns/promises';
import { getDomain } from 'tldts';
import { env } from '../config/env.js';
import { analyzeWithRules, isIpHost } from './ruleBasedDetectionService.js';
import { predictPhishing } from './mlDetectionService.js';
import { checkReputation } from './threatIntelligenceService.js';
import { analyzeWithGemini } from './geminiAnalysisService.js';
import { parseUrl } from './urlValidationService.js';

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];
const DNS_MISSING_CODES = new Set(['ENOTFOUND', 'ENODATA']);
const DOMAIN_LABEL_RE = /^[a-z0-9.-]+$/i;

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

// Queries ONLY the fixed trusted RDAP endpoint for domain registration age (SSRF-safe).
async function lookupRegistrationAgeDays(domain) {
  if (!env.domainAgeLookup || !domain || !DOMAIN_LABEL_RE.test(domain)) return null;
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: 'application/rdap+json, application/json' },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const regEvent = Array.isArray(data.events)
      ? data.events.find((e) => e?.eventAction === 'registration' && e?.eventDate)
      : null;
    if (!regEvent) return null;
    const regTime = Date.parse(regEvent.eventDate);
    if (!Number.isFinite(regTime)) return null;
    return Math.max(0, Math.floor((Date.now() - regTime) / 86400000));
  } catch {
    return null;
  }
}

export async function checkDomainIntelligence(input) {
  const host = parseUrl(input).url.hostname.replace(/\.$/, '');
  if (!host || isIpHost(host)) {
    return { status: 'skipped', resolved: null, registrar_age_days: null, note: 'IP hostnames skip domain DNS/RDAP checks' };
  }

  const dnsResult = await checkDns(input);
  if (dnsResult.status === 'unresolvable') {
    return { status: 'unresolvable', resolved: false, registrar_age_days: null, note: 'Domain does not resolve in DNS' };
  }
  if (dnsResult.status === 'unavailable') {
    return { status: 'unavailable', resolved: null, registrar_age_days: null, note: 'DNS lookup could not be reached' };
  }

  const registrableDomain = getDomain(host) || host;
  const ageDays = await lookupRegistrationAgeDays(registrableDomain);
  const note = ageDays !== null
    ? `Domain resolves in DNS; registration age ~${ageDays} day(s)`
    : 'Domain resolves in DNS; registration age unavailable';
  return { status: 'resolved', resolved: true, registrar_age_days: ageDays, note };
}

export const levelFor = (score) =>
  score >= env.thresholds.malicious ? 'High Risk' : score >= env.thresholds.suspicious ? 'Medium Risk' : 'Low Risk';

function buildExplanation({ level, score, indicators, mlPrediction, intel, domainInfo, geminiInfo }) {
  const parts = [`Final classification is ${level} (risk score ${score}/100).`];

  if (indicators.length) {
    parts.push(`Signals detected: ${indicators.map((i) => `${i.code} (+${i.weight})`).join(', ')}.`);
  } else {
    parts.push('No strong malicious URL indicators were detected.');
  }

  if (mlPrediction.available) {
    parts.push(`ML model predicted ${mlPrediction.label} (${(mlPrediction.probability * 100).toFixed(1)}% phishing probability, ${(mlPrediction.confidence * 100).toFixed(1)}% confidence).`);
  } else {
    parts.push('ML prediction was unavailable for this scan.');
  }

  if (domainInfo.note) parts.push(`${domainInfo.note}.`);

  if (intel.status === 'checked') {
    parts.push(intel.matches.length ? `Google Safe Browsing flagged: ${intel.matches.join(', ')}.` : 'Google Safe Browsing returned no matches.');
  } else if (intel.status === 'unavailable') {
    parts.push('Threat intelligence lookup could not be reached.');
  } else {
    parts.push('External threat intelligence is not configured.');
  }

  if (geminiInfo.status === 'analyzed') {
    parts.push(`Gemini supporting assessment (${geminiInfo.assessment}): ${geminiInfo.reasoning_summary}`);
  } else if (geminiInfo.status === 'unavailable' || geminiInfo.status === 'invalid') {
    parts.push('Gemini AI analysis was unavailable; verdict relies on local rules, ML, DNS, and threat intelligence.');
  }

  return parts.join(' ');
}

export function combineEvidence(
  rules,
  ml,
  intel,
  domainInfo = { status: 'skipped', resolved: null, registrar_age_days: null, note: '' },
  geminiInfo = { status: 'not_configured', assessment: null, suspicious_indicators: [], legitimate_indicators: [], reasoning_summary: '', recommended_action: '', model: null }
) {
  const indicators = [...rules.indicators];
  const methods = ['rule-based'];
  let score = rules.score;

  if (domainInfo.status === 'resolved' || domainInfo.status === 'unresolvable') {
    methods.push('dns');
    if (domainInfo.status === 'unresolvable') {
      score += 35;
      indicators.push({ code: 'UNRESOLVABLE_DOMAIN', weight: 35, source: 'dns', description: 'Domain does not resolve in DNS' });
    } else if (typeof domainInfo.registrar_age_days === 'number' && domainInfo.registrar_age_days < 30) {
      score += 15;
      indicators.push({
        code: 'NEWLY_REGISTERED_DOMAIN',
        weight: 15,
        source: 'domain-intel',
        description: `Domain was recently registered (~${domainInfo.registrar_age_days} days ago)`,
      });
    }
  }

  const mlPrediction = ml
    ? {
        available: true,
        label: ml.probability >= ml.threshold ? 'Phishing' : 'Legitimate',
        probability: Number(ml.probability.toFixed(4)),
        threshold: ml.threshold,
        confidence: Number(Math.max(ml.probability, 1 - ml.probability).toFixed(4)),
      }
    : { available: false, label: null, probability: null, threshold: null, confidence: null };

  if (ml) {
    methods.push('machine-learning');
    if (ml.probability >= ml.threshold) {
      // ML adds at most 35 points, so the model alone cannot label a URL High Risk.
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

  // Gemini acts strictly as supporting evidence and cannot alone classify a URL as High Risk.
  if (geminiInfo.status === 'analyzed') {
    methods.push('gemini-ai');
    if (geminiInfo.assessment === 'confirmed_malicious_evidence') {
      score += 20;
      indicators.push({ code: 'GEMINI_HIGH_CONCERN', weight: 20, source: 'gemini', description: geminiInfo.reasoning_summary });
    } else if (geminiInfo.assessment === 'suspicious_characteristics') {
      score += 10;
      indicators.push({ code: 'GEMINI_SUSPICIOUS', weight: 10, source: 'gemini', description: geminiInfo.reasoning_summary });
    }
  }

  score = Math.min(100, score);

  const hasConfirmedIntel = intel.status === 'checked' && intel.matches.length > 0;
  const insufficientEvidence =
    !hasConfirmedIntel &&
    score < env.thresholds.suspicious &&
    ((domainInfo.status === 'unavailable' && !ml && geminiInfo.status !== 'analyzed') ||
      (geminiInfo.status === 'analyzed' &&
        geminiInfo.assessment === 'insufficient_information' &&
        domainInfo.status !== 'resolved' &&
        intel.status !== 'checked'));

  const level = hasConfirmedIntel ? 'High Risk' : insufficientEvidence ? 'Unknown' : levelFor(score);

  let summary =
    level === 'Low Risk'
      ? 'No strong warning signs were found. This does NOT guarantee that the URL is safe.'
      : level === 'Unknown'
        ? 'Insufficient evidence to make a reliable risk decision. Treat with caution.'
        : `${indicators.length} warning sign(s) found. Classified as ${level}; treat with caution.`;
  if (intel.status === 'unavailable') summary += ' The reputation service could not be reached for this scan.';

  const threatIntelligence = {
    status: intel.status || 'not_configured',
    source: intel.status === 'checked' ? 'google-safe-browsing' : null,
    matches: intel.matches || [],
  };

  const domainIntelligence = {
    status: domainInfo.status || 'skipped',
    resolved: domainInfo.resolved ?? null,
    registrar_age_days: domainInfo.registrar_age_days ?? null,
    note: domainInfo.note || '',
  };

  const geminiAnalysis = {
    status: geminiInfo.status || 'not_configured',
    assessment: geminiInfo.assessment || null,
    suspicious_indicators: geminiInfo.suspicious_indicators || [],
    legitimate_indicators: geminiInfo.legitimate_indicators || [],
    reasoning_summary: geminiInfo.reasoning_summary || '',
    recommended_action: geminiInfo.recommended_action || '',
    model: geminiInfo.model || null,
  };

  const explanation = buildExplanation({
    level,
    score,
    indicators,
    mlPrediction,
    intel,
    domainInfo: domainIntelligence,
    geminiInfo: geminiAnalysis,
  });

  return {
    threat_level: level,
    threat_score: score,
    detected_indicators: indicators,
    analysis_summary: summary,
    explanation,
    detection_method: methods.join('+'),
    ml_prediction: mlPrediction,
    threat_intelligence: threatIntelligence,
    domain_intelligence: domainIntelligence,
    gemini_analysis: geminiAnalysis,
  };
}

export async function detect(url) {
  const rules = analyzeWithRules(url);
  const ml = predictPhishing(url);
  const [intel, domainInfo] = await Promise.all([checkReputation(url), checkDomainIntelligence(url)]);

  const parsed = parseUrl(url).url;
  const geminiFeatures = {
    hostname: parsed.hostname,
    protocol: parsed.protocol,
    url_length: url.length,
    rule_score: rules.score,
    rule_indicators: rules.indicators.map((i) => i.code),
    ml_phishing_probability: ml ? Number(ml.probability.toFixed(4)) : null,
    dns_status: domainInfo.status,
    domain_age_days: domainInfo.registrar_age_days,
  };
  const geminiInfo = await analyzeWithGemini({ url, features: geminiFeatures, intel });

  return combineEvidence(rules, ml, intel, domainInfo, geminiInfo);
}
