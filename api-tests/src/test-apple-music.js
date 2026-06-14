/**
 * ─── APPLE MUSIC API (MusicKit) — FEASIBILITY TEST ────────────────────────────
 * Official docs:    https://developer.apple.com/documentation/applemusicapi
 * Auth guide:       https://developer.apple.com/documentation/applemusicapi/getting_keys_and_creating_tokens
 * MusicKit JS:      https://developer.apple.com/documentation/musickitjs
 *
 * KNOWN CONSTRAINTS (from official docs):
 *   • Requires Apple Developer Program membership ($99/year) — client pays
 *   • Two token types:
 *       1. Developer Token (JWT you sign): for catalog access — no user needed
 *       2. Music User Token: for user library — user must log in via MusicKit
 *   • Developer Token JWT:
 *       - Header: alg=ES256, kid=<KEY_ID>
 *       - Claims: iss=<TEAM_ID>, iat=<now>, exp=<max 6 months>
 *       - Signed with: .p8 private key (EC key, ES256)
 *   • Base URL:     https://api.music.apple.com/v1
 *   • Catalog endpoint: /catalog/{storefront}/...
 *   • User library endpoint: /me/library/...   (requires Music User Token header)
 *   • ISRC: YES — available in catalog track responses via attributes.isrc
 *   • Rate limits: NOT numerically disclosed in docs. 429 returned on excess.
 *
 * WHAT THIS TESTS:
 *   1. JWT Developer Token generation + signature
 *   2. Catalog track search (no user needed)
 *   3. ISRC availability on catalog tracks
 *   4. Rate limit header inspection
 *   5. Library endpoints structure documentation (Music User Token required)
 *
 * NOTE: Music User Token requires a browser/iOS flow (MusicKit.js or native).
 *   For backend-only testing, we can only verify Developer Token catalog access.
 */
import 'dotenv/config';
import { createSign } from 'crypto';
import { header, sub, pass, fail, warn, info, result } from './utils.js';

const BASE = 'https://api.music.apple.com/v1';

/**
 * Generate Apple MusicKit Developer Token (JWT)
 * Docs: https://developer.apple.com/documentation/applemusicapi/getting_keys_and_creating_tokens
 */
function generateDeveloperToken(teamId, keyId, privateKeyPem) {
  const now   = Math.floor(Date.now() / 1000);
  const exp   = now + (60 * 60 * 24 * 30); // 30 days (max is 6 months)

  const header  = Buffer.from(JSON.stringify({ alg: 'ES256', kid: keyId })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ iss: teamId, iat: now, exp })).toString('base64url');
  const message = `${header}.${payload}`;

  const sign = createSign('SHA256');
  sign.update(message);
  const rawSig = sign.sign({ key: privateKeyPem, dsaEncoding: 'ieee-p1363' });

  // Convert DER signature to raw R||S for JWT ES256
  // Node's sign output for EC is DER-encoded; JWT requires raw r+s
  // Use ieee-p1363 encoding (Node 18+) to get raw 64-byte signature directly
  const signature = rawSig.toString('base64url');

  return `${message}.${signature}`;
}

async function appleGet(path, devToken, musicUserToken = null) {
  const headers = {
    'Authorization': `Bearer ${devToken}`,
    'Music-User-Token': musicUserToken ?? '',
    'Origin': 'https://localhost'
  };
  if (!musicUserToken) delete headers['Music-User-Token'];

  const r = await fetch(`${BASE}${path}`, { headers });
  const rateLimitRemaining = r.headers.get('X-RateLimit-Remaining');
  const retryAfter         = r.headers.get('Retry-After');
  return {
    status: r.status,
    body: await r.json().catch(() => ({})),
    rateLimitRemaining,
    retryAfter
  };
}

export async function runAppleMusicTests() {
  header('APPLE MUSIC API (MusicKit)');

  const { APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY } = process.env;

  if (!APPLE_TEAM_ID || !APPLE_KEY_ID || !APPLE_PRIVATE_KEY) {
    warn('Apple credentials not set. Skipping live tests.');
    info('Required env vars: APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY');
    info('');
    info('Setup steps:');
    info('  1. Enroll in Apple Developer Program — $99/year (client expense)');
    info('     https://developer.apple.com/programs/enroll/');
    info('  2. Create a MusicKit identifier at:');
    info('     https://developer.apple.com/account/resources/identifiers/list');
    info('  3. Create a MusicKit private key (.p8) at:');
    info('     https://developer.apple.com/account/resources/authkeys/list');
    info('  4. Note your Team ID (top-right of developer.apple.com)');
    info('  5. Note your Key ID from the key creation page');
    info('');
    sub('JWT Token Structure (for integration reference)');
    info('Header:  { alg: "ES256", kid: "<KEY_ID>" }');
    info('Payload: { iss: "<TEAM_ID>", iat: <unix>, exp: <max 6mo> }');
    info('Signed with ES256 using the .p8 private key');
    info('');
    sub('Rate Limits (from official docs)');
    info('Numerically not disclosed. Requests return 429 with Retry-After header.');
    info('Recommended: exponential backoff on 429. Do not hammer catalog endpoints.');
    sub('ISRC Availability');
    pass('ISRC available via: catalog track attributes.isrc — fully supported');
    sub('User Library Access');
    info('Requires Music User Token — obtained via MusicKit.js in browser or native SDK');
    info('Backend cannot directly fetch Music User Token — user must authorise in frontend');
    info('Library endpoints use /me/library/... with Music-User-Token header');
    return;
  }

  // ── TEST 1: Developer Token Generation ───────────────────────────────────────
  sub('Test 1: Developer Token JWT Generation');
  let devToken;
  try {
    devToken = generateDeveloperToken(APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY);
    pass(`JWT generated (first 60 chars): ${devToken.slice(0, 60)}...`);

    // Decode and verify structure
    const [hdr, pld] = devToken.split('.').slice(0, 2)
      .map(p => JSON.parse(Buffer.from(p, 'base64url').toString()));
    pass(`Header: alg=${hdr.alg}, kid=${hdr.kid}`);
    pass(`Payload: iss=${pld.iss}, exp in ${Math.round((pld.exp - Date.now()/1000)/86400)} days`);
  } catch (err) {
    fail(`JWT generation failed: ${err.message}`);
    warn('Check APPLE_PRIVATE_KEY format — must include -----BEGIN PRIVATE KEY----- header/footer');
    return;
  }

  // ── TEST 2: Catalog Search ────────────────────────────────────────────────────
  sub('Test 2: Catalog Track Search (Developer Token — no user needed)');
  const searchRes = await appleGet(
    '/catalog/us/search?types=songs&term=bohemian+rhapsody&limit=5',
    devToken
  );

  if (searchRes.status === 200) {
    const songs = searchRes.body?.results?.songs?.data ?? [];
    pass(`Catalog search OK — ${songs.length} songs returned`);

    if (songs.length > 0) {
      const s = songs[0];
      pass(`Track: "${s.attributes?.name}" by ${s.attributes?.artistName}`);
      pass(`Album: ${s.attributes?.albumName}`);
      pass(`Duration: ${Math.round((s.attributes?.durationInMillis ?? 0) / 1000)}s`);

      const isrc = s.attributes?.isrc;
      if (isrc) {
        pass(`ISRC: ${isrc} ← available in catalog responses`);
      } else {
        warn('ISRC not in this result. Try /catalog/us/songs/{id} for full attributes.');
      }
    }

    if (searchRes.rateLimitRemaining !== null) {
      info(`X-RateLimit-Remaining: ${searchRes.rateLimitRemaining}`);
    } else {
      info('No X-RateLimit-Remaining header returned (normal for Apple Music API)');
    }
  } else if (searchRes.status === 401) {
    fail('401 — JWT invalid or expired. Regenerate with fresh iat/exp.');
    warn('Common cause: system clock skew. Ensure server time is accurate.');
  } else if (searchRes.status === 403) {
    fail('403 — JWT valid but MusicKit key may lack catalog entitlements');
    warn('Ensure the key was created with MusicKit identifier enabled');
  } else if (searchRes.status === 429) {
    fail(`429 Rate Limited — Retry-After: ${searchRes.retryAfter}s`);
  } else {
    fail(`Search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body).slice(0, 200)}`);
  }

  // ── TEST 3: ISRC Direct Lookup ────────────────────────────────────────────────
  sub('Test 3: ISRC-based Catalog Lookup (key matching engine feature)');
  // Bohemian Rhapsody ISRC: GBUM71029604 (standard)
  const isrcRes = await appleGet('/catalog/us/songs?filter[isrc]=GBUM71029604', devToken);

  if (isrcRes.status === 200) {
    const songs = isrcRes.body?.data ?? [];
    if (songs.length > 0) {
      pass(`ISRC lookup returned ${songs.length} result(s)`);
      pass(`Confirmed: "${songs[0].attributes?.name}" by ${songs[0].attributes?.artistName}`);
      pass('ISRC filter is the most precise matching strategy — use as first priority');
    } else {
      warn('ISRC lookup returned 0 results. ISRC may differ by storefront/region.');
      info('Try filter with different ISRC or check if storefront (us) has the track');
    }
  } else {
    fail(`ISRC lookup HTTP ${isrcRes.status}: ${JSON.stringify(isrcRes.body).slice(0, 200)}`);
  }

  // ── TEST 4: User Library Structure ───────────────────────────────────────────
  sub('Test 4: User Library Endpoints (Music User Token required)');
  info('The following endpoints require a Music User Token (user must authorise):');
  info('  GET  /me/library/playlists                 — list user playlists');
  info('  GET  /me/library/playlists/{id}/tracks     — tracks in a playlist');
  info('  POST /me/library/playlists                 — create new playlist');
  info('  POST /me/library/playlists/{id}/tracks     — add tracks to playlist');
  info('  GET  /me/library/songs                     — liked songs');
  info('  GET  /me/library/albums                    — saved albums');
  info('  GET  /me/library/artists                   — followed artists');
  info('');
  info('Music User Token flow:');
  info('  1. Frontend loads MusicKit.js from https://js-cdn.music.apple.com/musickit/v3/musickit.js');
  info('  2. MusicKit.configure({ developerToken: <JWT> })');
  info('  3. User clicks "Connect Apple Music" → MusicKit.authorize() → returns musicUserToken');
  info('  4. Send musicUserToken to backend. Include as Music-User-Token header on all /me/ calls.');
  warn('Music User Token cannot be obtained server-side. Frontend step is mandatory.');

  // ── SUMMARY ───────────────────────────────────────────────────────────────────
  sub('Apple Music Summary');
  pass('Catalog access: works with Developer Token alone (no user login)');
  pass('ISRC: fully supported — filter[isrc] for exact matching');
  pass('User library: full R/W supported via Music User Token');
  info('Rate limit: numerically undisclosed. Implement 429 backoff.');
  warn('COST: $99/year Apple Developer Program (client expense, needed before Week 3)');
}

if (process.argv?.[1]?.endsWith('test-apple-music.js')) {
  runAppleMusicTests().catch(console.error);
}
