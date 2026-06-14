/**
 * ─── TIDAL OPEN API — FEASIBILITY TEST ────────────────────────────────────────
 * Official docs:  https://developer.tidal.com/documentation/api-sdk/api-sdk-overview
 * Auth docs:      https://developer.tidal.com/documentation/api-sdk/api-sdk-authorization
 * API reference:  https://developer.tidal.com/apiref
 *
 * KNOWN CONSTRAINTS (from official docs):
 *   • Self-serve: register at https://developer.tidal.com/dashboard (free)
 *   • OAuth 2.1 with mandatory PKCE for Authorization Code flow
 *   • Client Credentials: works for catalog (no user context)
 *   • Authorization Code: for user playlists/library
 *   • Token endpoint: https://auth.tidal.com/v1/oauth2/token
 *   • Base API URL:   https://openapi.tidal.com/v2/
 *   • Rate limits: NOT publicly disclosed in docs
 *   • Access token expires_in: 86400 (24 hours) per docs example
 *   • Content-Type header: application/vnd.tidal.v1+json (required)
 *
 * WHAT THIS TESTS:
 *   1. Client credentials token (catalog access, no user login)
 *   2. Album catalog lookup (confirms API is working)
 *   3. Track search + ISRC field availability
 *   4. Artist lookup
 */
import 'dotenv/config';
import { header, sub, pass, fail, warn, info, result, missingEnv } from './utils.js';

const TOKEN_URL = 'https://auth.tidal.com/v1/oauth2/token';
const API_BASE  = 'https://openapi.tidal.com/v2';
const HEADERS_V1 = {
  'accept': 'application/vnd.tidal.v1+json',
  'Content-Type': 'application/vnd.tidal.v1+json'
};

async function getClientCredToken() {
  const { TIDAL_CLIENT_ID: id, TIDAL_CLIENT_SECRET: secret } = process.env;
  const b64 = Buffer.from(`${id}:${secret}`).toString('base64');
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${b64}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

async function apiGet(path, token, countryCode = 'US') {
  const sep = path.includes('?') ? '&' : '?';
  const r = await fetch(`${API_BASE}${path}${sep}countryCode=${countryCode}`, {
    headers: { ...HEADERS_V1, 'Authorization': `Bearer ${token}` }
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

export async function runTidalTests() {
  header('TIDAL OPEN API');

  if (missingEnv(['TIDAL_CLIENT_ID', 'TIDAL_CLIENT_SECRET'])) {
    warn('Skipping — set TIDAL_CLIENT_ID and TIDAL_CLIENT_SECRET in .env');
    info('Register free at: https://developer.tidal.com/dashboard');
    return;
  }

  // ── TEST 1: Client Credentials Token ────────────────────────────────────────
  sub('Test 1: Client Credentials Token');
  const tokenRes = await getClientCredToken();

  if (tokenRes.status !== 200 || !tokenRes.body.access_token) {
    fail(`Token failed — HTTP ${tokenRes.status}: ${JSON.stringify(tokenRes.body)}`);
    return;
  }
  const token = tokenRes.body.access_token;
  pass(`Token acquired — token_type: ${tokenRes.body.token_type}, expires_in: ${tokenRes.body.expires_in}s`);
  info('Client credentials grants catalog access only (not user playlists/library)');

  // ── TEST 2: Catalog Album Lookup ─────────────────────────────────────────────
  sub('Test 2: Album Catalog Lookup (confirms API connectivity)');
  // Night at the Opera by Queen — TIDAL album ID 59727856 (from official quickstart docs)
  const albumRes = await apiGet('/albums/59727856', token);

  if (albumRes.status === 200) {
    const a = albumRes.body?.data?.attributes ?? albumRes.body;
    pass(`Album lookup OK — HTTP 200`);
    result('Album data', albumRes.body?.data ?? albumRes.body);
  } else {
    fail(`Album HTTP ${albumRes.status}: ${JSON.stringify(albumRes.body).slice(0, 200)}`);
  }

  // ── TEST 3: Track Search ─────────────────────────────────────────────────────
  sub('Test 3: Track Search — ISRC availability');
  const searchRes = await apiGet('/searchresults/bohemian%20rhapsody?include=tracks', token);

  if (searchRes.status === 200) {
    pass('Search endpoint reachable — HTTP 200');
    const included = searchRes.body?.included ?? [];
    const tracks = included.filter(i => i.type === 'tracks');
    if (tracks.length > 0) {
      pass(`Found ${tracks.length} track(s) in search`);
      const t = tracks[0];
      result('First track', t);
      const isrc = t?.attributes?.isrc;
      if (isrc) {
        pass(`ISRC present: ${isrc} ← CRITICAL for matching engine`);
      } else {
        warn('ISRC not in this response — check TIDAL API ref for correct include param');
      }
    } else {
      info('Search returned but no tracks in included array. Try different query or include params.');
      result('Raw response', searchRes.body);
    }
  } else {
    fail(`Search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body).slice(0, 300)}`);
    if (searchRes.status === 404) {
      info('Search endpoint URL may have changed. Check: https://developer.tidal.com/apiref');
    }
  }

  // ── TEST 4: Artists Lookup ────────────────────────────────────────────────────
  sub('Test 4: Artist Lookup');
  // Queen on TIDAL — ID varies; try via search or use a known ID
  const artistRes = await apiGet('/artists/7804', token); // Queen on TIDAL
  if (artistRes.status === 200) {
    pass('Artist endpoint OK');
    result('Artist', artistRes.body?.data ?? artistRes.body);
  } else {
    info(`Artist HTTP ${artistRes.status} — artist ID may differ, not critical`);
  }

  // ── SUMMARY ──────────────────────────────────────────────────────────────────
  sub('TIDAL Summary');
  pass('Most open platform: self-serve, free, full OAuth 2.1 documented');
  info('User playlists/library: needs Authorization Code flow (user login required)');
  info('OAuth auth endpoint: https://login.tidal.com/authorize');
  info('PKCE (S256) is MANDATORY for auth code flow (OAuth 2.1)');
  info('Rate limits: not disclosed — implement exponential backoff on 429');
  warn('ACTION: Register at https://developer.tidal.com/dashboard to get credentials');
}

if (process.argv?.[1]?.endsWith('test-tidal.js')) {
  runTidalTests().catch(console.error);
}
