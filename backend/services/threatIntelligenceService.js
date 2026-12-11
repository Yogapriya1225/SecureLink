// Google Safe Browsing (Lookup API v4). Only used when an API key is configured.
// The URL TEXT is sent to Google's API; the submitted site itself is never visited.
// Safe Browsing is for non-commercial use; commercial projects must use Google Web Risk.
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const ENDPOINT = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';

export async function checkReputation(url) {
  if (!env.safeBrowsingKey) return { status: 'not_configured', matches: [] };
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': env.safeBrowsingKey },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        client: { clientId: 'securelink', clientVersion: '1.0.0' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }],
        },
      }),
    });
    if (!response.ok) throw new Error(`Safe Browsing returned HTTP ${response.status}`);
    const data = await response.json();
    return { status: 'checked', matches: (data.matches || []).map((m) => m.threatType) };
  } catch (error) {
    logger.error('Threat intelligence lookup failed', error);
    return { status: 'unavailable', matches: [] };
  }
}
