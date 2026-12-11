// Loads .env once and exposes all settings from one place.
// Import this file first so variables exist before anything uses them.
import dotenv from 'dotenv';
dotenv.config({ quiet: true });

const num = (value, fallback) => (Number.isFinite(Number(value)) && value !== '' && value !== undefined ? Number(value) : fallback);
const e = process.env;

export const env = {
  port: num(e.PORT, 5000),
  nodeEnv: e.NODE_ENV || 'development',
  isProduction: e.NODE_ENV === 'production',
  mongoUri: e.MONGODB_URI || '',
  jwtSecret: e.JWT_SECRET || '',
  jwtExpiresIn: e.JWT_EXPIRES_IN || '1d',
  cloudinary: {
    cloudName: e.CLOUDINARY_CLOUD_NAME || '',
    apiKey: e.CLOUDINARY_API_KEY || '',
    apiSecret: e.CLOUDINARY_API_SECRET || '',
  },
  clientUrls: (e.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()).filter(Boolean),
  baseUrl: (e.BASE_URL || 'http://localhost:5000').replace(/\/+$/, ''),
  safeBrowsingKey: e.GOOGLE_SAFE_BROWSING_API_KEY || '',
  gemini: {
    apiKey: e.GEMINI_API_KEY || '',
    enabled: e.GEMINI_ENABLED !== 'false' && Boolean(e.GEMINI_API_KEY),
    model: e.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    timeoutMs: num(e.GEMINI_TIMEOUT_MS, 8000),
  },
  domainAgeLookup: e.DOMAIN_AGE_LOOKUP !== 'false',
  thresholds: {
    suspicious: num(e.THREAT_SUSPICIOUS_SCORE, 30),
    malicious: num(e.THREAT_MALICIOUS_SCORE, 70),
  },
  trustCountryHeader: e.TRUST_COUNTRY_HEADER === 'true',
  trustProxy: num(e.TRUST_PROXY, 0),
};

// Stops startup early with a readable message. Values are never printed.
export function validateEnv() {
  const problems = [];
  if (!env.mongoUri) problems.push('MONGODB_URI is empty');
  if (env.jwtSecret.length < 32) problems.push('JWT_SECRET must be at least 32 characters');
  if (env.thresholds.suspicious >= env.thresholds.malicious) problems.push('THREAT_SUSPICIOUS_SCORE must be lower than THREAT_MALICIOUS_SCORE');
  if (problems.length) throw new Error(`Invalid .env configuration:\n - ${problems.join('\n - ')}`);
}
