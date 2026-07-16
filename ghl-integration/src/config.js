// Minimal .env loader (no dependencies) + config resolution.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

function loadDotEnv() {
  try {
    const raw = readFileSync(join(ROOT, '.env'), 'utf8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      // strip surrounding quotes
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = val;
    }
  } catch {
    // no .env file — rely on process.env only
  }
}

loadDotEnv();

export const config = {
  pit: process.env.GHL_PIT || '',
  locationId: process.env.GHL_LOCATION_ID || '',
  version: process.env.GHL_API_VERSION || '2021-07-28',
  baseUrl: (process.env.GHL_BASE_URL || 'https://services.leadconnectorhq.com').replace(/\/+$/, ''),
};

export function assertConfig({ needLocation = true } = {}) {
  const missing = [];
  if (!config.pit) missing.push('GHL_PIT');
  if (needLocation && !config.locationId) missing.push('GHL_LOCATION_ID');
  if (missing.length) {
    throw new Error(
      `Missing required config: ${missing.join(', ')}.\n` +
        `Copy .env.example to .env and fill it in (see README).`
    );
  }
  if (config.pit && !config.pit.startsWith('pit-')) {
    console.warn('[warn] GHL_PIT does not start with "pit-" — is this really a Private Integration Token?');
  }
}
