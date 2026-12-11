// Feature extraction used by BOTH training and prediction, so they always match.
//
// Only the HOST NAME is used. In PhiUSIIL, legitimate URLs are mostly bare home pages,
// so path and scheme features would teach the model "has a path = phishing".
import { getDomain, getSubdomain, getDomainWithoutSuffix, getPublicSuffix } from 'tldts';

export const FEATURE_NAMES = [
  'host_length', 'domain_name_length', 'subdomain_length', 'subdomain_count', 'dot_count', 'hyphen_count',
  'digit_count', 'digit_ratio', 'is_ip', 'has_punycode', 'suffix_length', 'host_entropy',
  'vowel_ratio', 'longest_label', 'max_repeated_char', 'has_security_word',
];

function entropy(text) {
  const counts = {};
  for (const c of text) counts[c] = (counts[c] || 0) + 1;
  return -Object.values(counts).reduce((s, n) => s + (n / text.length) * Math.log2(n / text.length), 0);
}

// Returns numbers in exactly the order of FEATURE_NAMES, or null for invalid input.
export function extractFeatures(input) {
  let host;
  try {
    host = new URL(/^https?:\/\//i.test(input) ? input : `http://${input}`).hostname;
  } catch {
    return null;
  }
  host = host.replace(/\.$/, '').replace(/^www\./, '');
  if (!host) return null;
  const ip = host.startsWith('[') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const sub = ip ? '' : getSubdomain(host) || '';
  const name = ip ? '' : getDomainWithoutSuffix(host) || '';
  const digits = (host.match(/\d/g) || []).length;
  const labels = host.split('.');
  const runs = host.match(/(.)\1*/g) || [''];
  return [
    host.length, name.length, sub.length, sub ? sub.split('.').length : 0, labels.length - 1,
    (host.match(/-/g) || []).length, digits, digits / host.length, ip ? 1 : 0, host.includes('xn--') ? 1 : 0,
    ip ? 0 : (getPublicSuffix(host) || '').length, entropy(host),
    (host.match(/[aeiou]/g) || []).length / host.length,
    Math.max(...labels.map((l) => l.length)), Math.max(...runs.map((r) => r.length)),
    /(login|secure|verify|account|update|signin|bank)/.test(host) ? 1 : 0,
  ];
}

// Used to keep every URL of one domain in the same data split.
export function groupKey(input) {
  try {
    const host = new URL(/^https?:\/\//i.test(input) ? input : `http://${input}`).hostname;
    return getDomain(host, { allowPrivateDomains: true }) || host;
  } catch {
    return null;
  }
}

export const scale = (row, mean, std) => row.map((v, i) => (v - mean[i]) / std[i]);
