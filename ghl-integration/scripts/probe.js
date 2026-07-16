#!/usr/bin/env node
// Capability probe: discover what your Private Integration Token can actually do.
//
// It calls a curated set of READ-ONLY endpoints and reports, per capability,
// whether the token is authorized (2xx), forbidden/missing-scope (401/403),
// or the endpoint doesn't exist for this account (404). This is the fastest
// way to "reverse engineer" the effective scope set of a PIT, because GHL has
// no official token-introspection endpoint.
//
// Usage:  node scripts/probe.js
//         node scripts/probe.js --json
import { makeClient } from '../src/client.js';
import { config } from '../src/config.js';

const asJson = process.argv.includes('--json');

// Each probe is a read-only GET. `needsLocation` marks calls that require the
// locationId query param. Paths that embed the location use {loc}.
const PROBES = [
  { cap: 'contacts.read',        method: 'GET', path: '/contacts/',                       query: { locationId: '{loc}', limit: 1 } },
  { cap: 'conversations.read',   method: 'GET', path: '/conversations/search',            query: { locationId: '{loc}', limit: 1 } },
  { cap: 'workflows.read',       method: 'GET', path: '/workflows/',                      query: { locationId: '{loc}' } },
  { cap: 'opportunities.read',   method: 'GET', path: '/opportunities/pipelines',         query: { locationId: '{loc}' } },
  { cap: 'calendars.read',       method: 'GET', path: '/calendars/',                      query: { locationId: '{loc}' } },
  { cap: 'forms.read',           method: 'GET', path: '/forms/',                          query: { locationId: '{loc}', limit: 1 } },
  { cap: 'campaigns.read',       method: 'GET', path: '/campaigns/',                      query: { locationId: '{loc}' } },
  { cap: 'tags.read',            method: 'GET', path: '/locations/{loc}/tags' },
  { cap: 'customFields.read',    method: 'GET', path: '/locations/{loc}/customFields' },
  { cap: 'customValues.read',    method: 'GET', path: '/locations/{loc}/customValues' },
  { cap: 'users.read',           method: 'GET', path: '/users/',                          query: { locationId: '{loc}' } },
  { cap: 'location.read',        method: 'GET', path: '/locations/{loc}' },
  { cap: 'businesses.read',      method: 'GET', path: '/businesses/',                     query: { locationId: '{loc}' } },
  { cap: 'medialibrary.read',    method: 'GET', path: '/medias/files',                    query: { locationId: '{loc}', limit: 1, altId: '{loc}', altType: 'location' } },
];

function classify(status) {
  if (status >= 200 && status < 300) return 'AUTHORIZED';
  if (status === 401) return 'UNAUTHORIZED (bad/expired token)';
  if (status === 403) return 'FORBIDDEN (scope not granted)';
  if (status === 404) return 'NOT FOUND (endpoint/resource absent)';
  if (status === 422) return 'AUTHORIZED (reached handler; param issue)';
  if (status === 429) return 'RATE LIMITED (retry later)';
  return `HTTP ${status}`;
}

function subst(str, loc) {
  return typeof str === 'string' ? str.replaceAll('{loc}', loc) : str;
}

async function main() {
  const client = makeClient({ needLocation: true });
  const loc = config.locationId;
  const results = [];

  for (const p of PROBES) {
    const path = subst(p.path, loc);
    const query = p.query
      ? Object.fromEntries(Object.entries(p.query).map(([k, v]) => [k, subst(v, loc)]))
      : undefined;
    let status = 0, note = '';
    try {
      const r = await client.request(p.method, path, { query });
      status = r.status;
      if (!r.ok && r.data && r.data.message) note = String(r.data.message).slice(0, 140);
    } catch (err) {
      note = err.message.slice(0, 140);
    }
    results.push({ capability: p.cap, status, verdict: classify(status), note });
  }

  if (asJson) {
    console.log(JSON.stringify({ locationId: loc, version: config.version, results }, null, 2));
    return;
  }

  console.log(`\nGHL Private Integration — capability probe`);
  console.log(`Location: ${loc}   API version: ${config.version}\n`);
  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('CAPABILITY', 22) + pad('STATUS', 8) + 'VERDICT');
  console.log('-'.repeat(70));
  for (const r of results) {
    console.log(pad(r.capability, 22) + pad(r.status || '-', 8) + r.verdict + (r.note ? `  — ${r.note}` : ''));
  }
  const ok = results.filter((r) => r.verdict.startsWith('AUTHORIZED')).length;
  console.log('-'.repeat(70));
  console.log(`${ok}/${results.length} capabilities authorized.\n`);
  console.log('Tip: re-run after adding scopes in GHL → Settings → Private Integrations.');
}

main().catch((err) => {
  console.error('\n[probe failed]', err.message, '\n');
  process.exit(1);
});
