// Parses and normalizes a URL string. Nothing here ever opens the URL.
import { ApiError } from '../utils/ApiError.js';

export function parseUrl(input) {
  const raw = String(input ?? '').trim();
  if (!raw) throw new ApiError(400, 'URL is required');
  if (raw.length > 2048) throw new ApiError(400, 'URL is longer than 2048 characters');
  if (/[\s\u0000-\u001f\u007f]/.test(raw)) throw new ApiError(400, 'URL must not contain spaces or control characters');

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
  // "javascript:alert(1)" or "data:..." are schemes without "//" and are rejected.
  if (!hasScheme && /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw)) throw new ApiError(400, 'Only http and https URLs are supported');

  let url;
  try {
    url = new URL(hasScheme ? raw : `http://${raw}`);
  } catch {
    throw new ApiError(400, 'Invalid URL structure');
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new ApiError(400, 'Only http and https URLs are supported');
  const host = url.hostname;
  if (!host.startsWith('[') && (!host.includes('.') || host.split('.').some((l, i, a) => !l && i !== a.length - 1))) {
    throw new ApiError(400, 'URL must contain a valid domain name or IP address');
  }
  // The host exactly as typed (before the URL class rewrites it), used to spot obfuscation.
  const rawHost = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[/?#\\]/)[0].split('@').pop().replace(/:\d*$/, '');
  return { raw, url, rawHost: rawHost.toLowerCase(), normalized: url.href };
}
