// Tiny logger that also removes secrets from anything it prints.
import { env } from '../config/env.js';

export function redact(text) {
  let out = String(text ?? '').replace(/(mongodb(?:\+srv)?:\/\/)[^@\s/]+@/gi, '$1****:****@');
  for (const secret of [env.jwtSecret, env.cloudinary.apiSecret, env.cloudinary.apiKey, env.safeBrowsingKey]) {
    if (secret && secret.length > 5) out = out.split(secret).join('****');
  }
  return out;
}

export const logger = {
  info: (msg) => console.log(redact(msg)),
  warn: (msg) => console.warn(redact(`[WARN] ${msg}`)),
  // Prints the real error message, plus the stack outside production.
  error: (msg, err) => {
    console.error(redact(`[ERROR] ${msg}${err ? `: ${err.message || JSON.stringify(err)}` : ''}`));
    if (err?.stack && !env.isProduction) console.error(redact(err.stack));
  },
};
