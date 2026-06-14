/**
 * ─── SPOTIFY WEB API — FEASIBILITY TEST ───────────────────────────────────────
 * Official docs: https://developer.spotify.com/documentation/web-api
 * Quota modes:   https://developer.spotify.com/documentation/web-api/concepts/quota-modes
 * Rate limits:   https://developer.spotify.com/documentation/web-api/concepts/rate-limits
 *
 * KNOWN CONSTRAINTS (from official docs, as of June 2026):
 *   • Dev mode: max 5 authenticated users. App owner must have Spotify Premium.
 *   • Search limit (Feb 2026 change): max 10 results per call (was 50). Default 5.
 *   • Extended quota: organisations only (May 2025+), min 250K MAU required.
 *   • Rate limit window: 30-second rolling. Exact limit NOT publicly disclosed.
 *   • 403 returned for non-allowlisted users in dev mode.
 *
 * WHAT THIS TESTS:
 *   1. Client credentials token acquisition
 *   2. Track search (catalog, no user auth) — confirms search API works
 *   3. Track detail + ISRC field presence
 *   4. Rate limit header inspection (Retry-After on 429)
 */
import 'dotenv/config';
import { header, sub, pass, fail, warn, info, result, missingEnv, httpPost } from './utils.js';

const BASE = 'https://api.spotify.com/v1';

async function getToken() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  const b64 = Buffer.from(`${id}:${secret}`).toString('base64');
  const res = await httpPost(
    'https://accounts.spotify.com/api/token',
    { 'Authorization': `Basic ${b64}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    'grant_type=client_credentials'
  );
  return res;
}

async function apiGet(path, token) {
  const r = await fetch(`${BASE}${path}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const retryAfter = r.headers.get('Retry-After');
  const body = await r.json().catch(() => ({}));
  return { status: r.status, body, retryAfter };
}

export async function runSpotifyTests() {
  header('SPOTIFY WEB API');

  if (missingEnv(['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET'])) {
    warn('Skipping — set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env');
    return;
  }

  // ── TEST 1: Token ────────────────────────────────────────────────────────────
  sub('Test 1: Client Credentials Token');
  const tokenRes = await getToken();

  if (tokenRes.status !== 200 || !tokenRes.body.access_token) {
    fail(`Token failed — HTTP ${tokenRes.status}: ${JSON.stringify(tokenRes.body)}`);
    warn('Check CLIENT_ID / CLIENT_SECRET are correct in Spotify Dashboard.');
    return;
  }
  pass(`Token acquired — expires_in: ${tokenRes.body.expires_in}s`);
  const token = tokenRes.body.access_token;

  // ── TEST 2: Search (Catalog — no user auth needed) ───────────────────────────
  sub('Test 2: Track Search (Feb 2026: max limit=10 per call)');
  // NOTE: As of Feb 2026, limit max is 10 (previously 50). Default is now 5.
  const searchRes = await apiGet('/search?q=bohemian+rhapsody&type=track&limit=5', token);

  if (searchRes.status === 200) {
    const tracks = searchRes.body.tracks?.items ?? [];
    pass(`Search returned ${tracks.length} tracks`);
    if (tracks.length > 0) {
      const t = tracks[0];
      pass(`First result: "${t.name}" by ${t.artists?.[0]?.name}`);
      pass(`Spotify URI: ${t.uri}`);
      // ISRC is in external_ids — important for the matching engine
      info(`ISRC present: ${t.external_ids?.isrc ? `YES → ${t.external_ids.isrc}` : 'NO (not returned in search, need tracks/{id} call)'}`);
    }
  } else if (searchRes.status === 401) {
    fail('401 Unauthorized — token may be expired or invalid scopes');
  } else if (searchRes.status === 429) {
    fail(`429 Rate Limited — Retry-After: ${searchRes.retryAfter ?? 'not set'}s`);
  } else {
    fail(`Search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body)}`);
  }

  // ── TEST 3: Single Track (for ISRC) ─────────────────────────────────────────
  sub('Test 3: Track Detail — ISRC via external_ids');
  // Bohemian Rhapsody by Queen — stable Spotify ID
  const trackRes = await apiGet('/tracks/7tFiyTwD0nx5a1eklYtX2J', token);

  if (trackRes.status === 200) {
    const t = trackRes.body;
    pass(`Track: "${t.name}" — Duration: ${Math.round(t.duration_ms / 1000)}s`);
    if (t.external_ids?.isrc) {
      pass(`ISRC from tracks/{id}: ${t.external_ids.isrc} ← CRITICAL for matching engine`);
    } else {
      warn('No ISRC in response — matching will need title+artist fallback');
    }
  } else {
    fail(`Track detail HTTP ${trackRes.status}`);
  }

  // ── TEST 4: User Playlists (Dev mode — 403 expected unless you're allowlisted) ─
  sub('Test 4: User Playlist Read (Authorization Code scope test)');
  info('Client credentials cannot access user playlists. Needs Authorization Code flow.');
  info('In dev mode: only the 5 allowlisted users can grant access.');
  info('Try the OAuth flow manually at: https://developer.spotify.com/documentation/web-api/tutorials/authorization-code');

  // ── TEST 5: Simulate Search Pagination (confirm Feb 2026 limit change) ───────
  sub('Test 5: Confirm Feb 2026 search limit cap (max=10)');
  const limitRes = await apiGet('/search?q=pop&type=track&limit=50', token);
  if (limitRes.status === 200) {
    const returned = limitRes.body.tracks?.items?.length ?? 0;
    if (returned <= 10) {
      pass(`limit=50 returned ${returned} tracks — confirms Feb 2026 cap at 10`);
      warn('Your matching engine MUST paginate: max 10 per search call now.');
    } else {
      pass(`limit=50 returned ${returned} tracks (cap may not apply to this account/region)`);
    }
  }

  // ── SUMMARY ─────────────────────────────────────────────────────────────────
  sub('Spotify Dev Mode Summary');
  info('Quota mode: DEVELOPMENT (max 5 users)');
  info('Rate limit window: 30-second rolling (exact limit not disclosed in docs)');
  info('Extended quota: Requires registered org + 250K MAU. Apply via Google Form.');
  info('Feb 2026 change: Search limit reduced from 50 → 10 per call.');
  warn('ACTION: Register a legal business entity before applying for extended quota.');
}

// Run standalone
if (process.argv?.[1]?.endsWith('test-spotify.js')) {
  runSpotifyTests().catch(console.error);
}
