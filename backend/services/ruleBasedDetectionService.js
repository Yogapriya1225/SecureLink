// Scores a URL using only its text. Each rule adds points (weight).
// One weak signal (for example a keyword) is never enough to flag a URL.
import { getDomain, getSubdomain, getDomainWithoutSuffix } from 'tldts';
import { parseUrl } from './urlValidationService.js';

const BRANDS = {
  paypal: ['paypal.com'], google: ['google.com', 'google.co.in'], microsoft: ['microsoft.com'],
  apple: ['apple.com', 'icloud.com'], amazon: ['amazon.com', 'amazon.in', 'amazonaws.com'], facebook: ['facebook.com'],
  instagram: ['instagram.com'], netflix: ['netflix.com'], whatsapp: ['whatsapp.com'], linkedin: ['linkedin.com'],
  flipkart: ['flipkart.com'], paytm: ['paytm.com'], hdfcbank: ['hdfcbank.com'], icicibank: ['icicibank.com'],
  chatgpt: ['chatgpt.com', 'openai.com'], openai: ['openai.com', 'chatgpt.com'], github: ['github.com'],
  dropbox: ['dropbox.com'], adobe: ['adobe.com'], icloud: ['icloud.com', 'apple.com'],
  chase: ['chase.com'], wellsfargo: ['wellsfargo.com'], fedex: ['fedex.com'], dhl: ['dhl.com'],
};
const KEYWORDS = ['login', 'signin', 'verify', 'secure', 'account', 'update', 'confirm', 'password', 'banking', 'wallet', 'free', 'bonus', 'suspend', 'unlock', 'kyc'];
const RISKY_TLDS = ['zip', 'mov', 'tk', 'ml', 'ga', 'cf', 'gq', 'xyz', 'top', 'click', 'country', 'work'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'cutt.ly', 'rb.gy'];
const REDIRECT_PARAMS = ['url', 'redirect', 'redirect_url', 'redirect_uri', 'next', 'return', 'returnurl', 'goto', 'dest', 'destination', 'continue', 'target'];

export const isIpHost = (host) => host.startsWith('[') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

// Detects non-ASCII homoglyph characters in the raw hostname before punycode conversion.
const hasNonAsciiChars = (text) => /[^\x00-\x7F]/.test(text);

// Normalizes common digit/character homoglyphs (e.g. 0->o, 1->l, rn->m, vv->w).
function normalizeLookalike(text) {
  return text
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/8/g, 'b')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

// True when a token is 1 insertion, deletion, substitution, or adjacent swap away from a brand.
function isSingleEditTypo(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const diffs = [];
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) diffs.push(i);
    if (diffs.length === 1) return true;
    return diffs.length === 2 && diffs[1] === diffs[0] + 1
      && a[diffs[0]] === b[diffs[1]] && a[diffs[1]] === b[diffs[0]];
  }
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) { i += 1; j += 1; continue; }
    if (skipped) return false;
    skipped = true;
    j += 1;
  }
  return true;
}

export function analyzeWithRules(input) {
  const { raw, url, rawHost } = parseUrl(input);
  const found = [];
  const add = (code, weight, description) => found.push({ code, weight, description, source: 'rules' });

  const host = url.hostname.replace(/\.$/, '');
  const ip = isIpHost(host);
  const domain = ip ? host : getDomain(host) || host;
  const subdomain = ip ? '' : getSubdomain(host) || '';
  const name = ip ? '' : getDomainWithoutSuffix(host) || '';
  const tld = ip ? '' : host.split('.').pop();

  if (ip) add('IP_HOSTNAME', 35, 'An IP address is used instead of a domain name');
  if (ip && !host.startsWith('[') && rawHost !== host) add('OBFUSCATED_IP', 35, 'The IP address is written in a disguised format');
  if (url.username || url.password) add('CREDENTIALS_IN_URL', 35, 'Text before "@" can disguise the real destination');
  if (hasNonAsciiChars(rawHost)) add('HOMOGLYPH_CHAR', 35, 'Domain contains non-ASCII characters that may imitate standard letters');
  if (host.includes('xn--')) add('PUNYCODE', 30, 'Internationalized domain that may imitate another with look-alike letters');
  if (/%[0-9a-f]{2}/i.test(rawHost)) add('ENCODED_HOST', 30, 'The host name is percent-encoded');
  if ((raw.match(/%[0-9a-f]{2}/gi) || []).length > 5 || /%25[0-9a-f]{2}/i.test(raw)) add('HEAVY_ENCODING', 15, 'Heavy or double percent-encoding');
  if (raw.includes('\\')) add('BACKSLASH', 15, 'Backslashes in the URL');
  const dotCount = (host.match(/\./g) || []).length;
  if (dotCount >= 5) add('EXCESSIVE_DOTS', 15, 'Unusually many dots in the hostname');
  if (subdomain && subdomain.replace(/^www\.?/, '').split('.').filter(Boolean).length >= 3) add('EXCESSIVE_SUBDOMAINS', 20, 'Unusually many subdomains');
  if (url.href.length > 150) add('VERY_LONG_URL', 20, 'URL is longer than 150 characters');
  else if (url.href.length > 75) add('LONG_URL', 8, 'URL is longer than 75 characters');
  else if (`${url.pathname}${url.search}`.length > 100) add('LONG_PATH_OR_QUERY', 8, 'Unusually long path or query string');
  if ((host.match(/-/g) || []).length >= 3) add('MANY_HYPHENS', 15, 'Many hyphens in the domain');
  if (/[;~]|\/\/+/g.test(`${url.pathname}${url.search}`)) add('SUSPICIOUS_SPECIAL_CHARS', 12, 'Unusual special characters or extra slashes in path/query');
  if (name.length >= 8 && (name.match(/\d/g) || []).length / name.length > 0.3) add('MANY_DIGITS', 10, 'Many digits in the domain name');
  if (RISKY_TLDS.includes(tld)) add('RISKY_TLD', 15, `The ".${tld}" ending is often abused`);
  if (url.port) add('UNUSUAL_PORT', 10, `Non-standard port ${url.port}`);
  if (url.protocol === 'http:') add('NO_HTTPS', 8, 'Connection would not be encrypted (HTTPS alone does not prove safety either)');
  if (SHORTENERS.includes(domain)) add('URL_SHORTENER', 20, 'A shortener hides the final destination');

  // Brand names used on a domain the brand does not own, including homoglyphs (paypa1, rnicrosoft) and typos (chtgpt).
  const unswapped = normalizeLookalike(host);
  const tokens = host.split(/[.-]/);
  const swappedTokens = unswapped.split(/[.-]/);
  let matchedBrand = false;
  for (const [brand, official] of Object.entries(BRANDS)) {
    if (official.includes(domain)) continue;
    // Short brand names must be a whole word, so "pineapple" is not read as "apple".
    const matches = (list) => list.some((t) => t === brand || (brand.length >= 6 && t.includes(brand)));
    if (matches(tokens)) { add('BRAND_IMPERSONATION', 35, `Uses the name "${brand}" on a domain not on its official list`); matchedBrand = true; break; }
    if (matches(swappedTokens)) { add('LOOKALIKE_BRAND', 45, `Domain imitates "${brand}" with swapped characters`); matchedBrand = true; break; }
    if (brand.length >= 6 && swappedTokens.some((t) => isSingleEditTypo(t, brand))) {
      add('LOOKALIKE_BRAND', 45, `Domain imitates "${brand}" with a lookalike typo`);
      matchedBrand = true;
      break;
    }
  }

  const pathAndQuery = `${url.pathname}${url.search}`.toLowerCase();
  if (!matchedBrand) {
    const embedded = Object.entries(BRANDS).find(([, official]) =>
      !official.includes(domain) && official.some((d) => pathAndQuery.includes(d))
    );
    if (embedded) add('EMBEDDED_BRAND_IN_PATH', 20, `Official domain "${embedded[1][0]}" appears inside the path or query of another site`);
  }

  const text = `${host}${url.pathname}${url.search}`.toLowerCase();
  const words = KEYWORDS.filter((k) => text.includes(k));
  if (words.length) add('SUSPICIOUS_KEYWORDS', Math.min(words.length * 8, 16), `Words common in phishing: ${words.join(', ')}`);
  if (words.length >= 3) add('KEYWORD_COMBINATION', 12, `Multiple phishing-related terms combined (${words.slice(0, 4).join(', ')})`);

  for (const [key, value] of url.searchParams) {
    if (!REDIRECT_PARAMS.includes(key.toLowerCase())) continue;
    if (/^\s*(javascript|data):/i.test(value)) { add('SCRIPT_REDIRECT', 45, `Parameter "${key}" carries a script or data URL`); break; }
    const target = /^(https?:)?\/\/([^/?#]+)/i.exec(value);
    if (target && getDomain(target[2]) !== domain) { add('EXTERNAL_REDIRECT', 25, `Parameter "${key}" points to another site`); break; }
  }
  if (/\.(exe|scr|bat|cmd|msi|apk|js|vbs|jar)$/i.test(url.pathname)) add('EXECUTABLE_FILE', 25, 'Link points to a program or script file');

  const score = Math.min(100, found.reduce((sum, i) => sum + i.weight, 0));
  return { score, indicators: found };
}
