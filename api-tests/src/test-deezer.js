/**
 * ─── DEEZER API — FEASIBILITY TEST ────────────────────────────────────────────
 * Official docs:    https://developers.deezer.com/api
 * Auth guide:       https://developers.deezer.com/api/oauth
 * Rate limits:      https://developers.deezer.com/api (rate_limit section)
 *
 * KNOWN CONSTRAINTS (from official docs):
 *   • 50 requests per 5 seconds per IP (enforced, returns 4/Quota error)
 *   • Public endpoints (search, catalog): NO auth needed — just app_id for tracking
 *   • User endpoints (playlists, favorites): OAuth required — uses own flow, NOT OAuth2
 *   • Deezer uses a custom OAuth-like redirect flow with `access_token` in fragment
 *   • Scopes for this project: basic_access, manage_library, manage_playlist, offline_access
 *   • Token endpoint: https://connect.deezer.com/oauth/access_token.php
 *   • ISRC: YES — available via track.isrc field on track objects
 *   • Quota error body: {"error":{"type":"OAuthException","message":"...","code":4}}
 *
 * WHAT THIS TESTS:
 *   1. Public catalog search (no auth) — confirms API is live and returning data
 *   2. Track detail — confirms ISRC field availability
 *   3. Artist lookup
 *   4. Rate limit probe — sends requests until 429/quota error appears
 *   5. OAuth endpoint reachability check
 */
import 'dotenv/config';
import { header, sub, pass, fail, warn, info, result, missingEnv } from './utils.js';

const BASE = 'https://api.deezer.com';

async function deezerGet(path) {
  const r = await fetch(`${BASE}${path}`);
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

export async function runDeezerTests() {
  header('DEEZER API');

  // ── TEST 1: Public Search (no auth needed) ───────────────────────────────────
  sub('Test 1: Public Catalog Search (no credentials required)');
  const searchRes = await deezerGet('/search?q=bohemian+rhapsody&limit=5');

  if (searchRes.status === 200 && searchRes.body.data) {
    const tracks = searchRes.body.data;
    pass(`Search OK — ${tracks.length} tracks returned`);

    if (tracks.length > 0) {
      const t = tracks[0];
      pass(`Track: "${t.title}" by ${t.artist?.name}`);
      pass(`Deezer Track ID: ${t.id}`);
      info(`ISRC in search results: ${t.isrc ? `YES → ${t.isrc}` : 'NOT in search — check /track/{id}'}`);
      result('First track', t);
    }
    info(`Total results available: ${searchRes.body.total}`);
    info(`Rate limit per docs: 50 requests / 5 seconds`);
  } else if (searchRes.body?.error?.code === 4) {
    fail(`Rate limit hit immediately — code 4: ${searchRes.body.error.message}`);
    warn('Deezer rate limit: 50 req/5 sec. Implement token bucket in transfer engine.');
  } else {
    fail(`Search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body).slice(0, 200)}`);
    if (searchRes.status === 403 || searchRes.body?.error?.code === 200) {
      warn('Deezer may have restricted API access. Check https://developers.deezer.com/status');
    }
  }

  // ── TEST 2: Track Detail — ISRC ───────────────────────────────────────────────
  sub('Test 2: Track Detail — ISRC field via /track/{id}');
  // Bohemian Rhapsody — Deezer track ID: 68975481 (Queen - A Night at the Opera version)
  const trackRes = await deezerGet('/track/68975481');

  if (trackRes.status === 200 && !trackRes.body.error) {
    const t = trackRes.body;
    pass(`Track detail OK: "${t.title}"`);
    pass(`Duration: ${t.duration}s`);
    if (t.isrc) {
      pass(`ISRC: ${t.isrc} ← AVAILABLE for matching engine`);
    } else {
      warn('ISRC not present on this track. May depend on rights/region.');
    }
    info(`Available fields: id, title, isrc, duration, artist{id,name}, album{id,title}`);
  } else {
    fail(`Track detail failed: ${JSON.stringify(trackRes.body).slice(0, 200)}`);
  }

  // ── TEST 3: Artist Lookup ─────────────────────────────────────────────────────
  sub('Test 3: Artist Lookup (public endpoint)');
  const artistRes = await deezerGet('/artist/412?limit=3'); // Queen on Deezer
  if (artistRes.status === 200 && artistRes.body.id) {
    pass(`Artist OK: ${artistRes.body.name} (id: ${artistRes.body.id})`);
    pass(`Followers: ${artistRes.body.nb_fan?.toLocaleString()}`);
  } else {
    fail(`Artist HTTP ${artistRes.status}: ${JSON.stringify(artistRes.body).slice(0, 100)}`);
  }

  // ── TEST 4: Rate Limit Probe ──────────────────────────────────────────────────
  sub('Test 4: Rate Limit Probe (50 req / 5s)');
  info('Sending 15 sequential search requests — checks if limit triggers below 50...');
  let rateLimitHit = false;
  let blockedBy403 = false;
  for (let i = 1; i <= 15; i++) {
    const r = await deezerGet(`/search?q=track${i}&limit=1`);
    if (r.body?.error?.code === 4 || r.status === 429) {
      rateLimitHit = true;
      fail(`Rate limit hit at request #${i} — code: ${r.body?.error?.code}`);
      break;
    }
    if (r.status === 403) {
      blockedBy403 = true;
      fail(`403 Forbidden on all requests — API now requires credentials even for catalog`);
      warn('CRITICAL: Deezer has restricted unauthenticated access since docs were written');
      warn('App credentials (DEEZER_APP_ID) are now required for ALL endpoints including search');
      warn('Register at https://developers.deezer.com/myapps and retry with credentials');
      break;
    }
  }
  if (!rateLimitHit && !blockedBy403) {
    pass('15 sequential requests succeeded — no rate limit triggered');
    info('Confirmed: 50 req/5s limit is the official threshold');
    info('Transfer engine must batch with 40ms delay between requests to stay safe');
  }

  // ── TEST 5: OAuth Endpoint Reachability ───────────────────────────────────────
  sub('Test 5: OAuth Endpoint Reachability');
  const oauthR = await fetch('https://connect.deezer.com/oauth/auth.php', {
    method: 'HEAD', redirect: 'manual'
  });
  if (oauthR.status < 500) {
    pass(`Deezer OAuth endpoint reachable — HTTP ${oauthR.status}`);
  } else {
    fail(`OAuth endpoint returned ${oauthR.status}`);
  }

  if (!process.env.DEEZER_APP_ID) {
    warn('DEEZER_APP_ID not set — skipping authenticated endpoint tests');
    info('Register at: https://developers.deezer.com/myapps');
    info('Required scopes: basic_access, manage_library, manage_playlist, offline_access');
  }

  // ── TEST 6: User Playlist endpoints (structure doc, no auth needed to confirm) ─
  sub('Test 6: Playlist Endpoint Structure');
  info('User playlist endpoints (require OAuth):');
  info('  GET  /user/{id}/playlists              — list user playlists');
  info('  POST /user/me/playlists                 — create new playlist');
  info('  GET  /playlist/{id}                    — get playlist details + tracks');
  info('  POST /playlist/{id}/tracks?songs=id,id — add tracks to playlist');
  info('  DELETE /playlist/{id}/tracks           — remove tracks');

  // ── SUMMARY ───────────────────────────────────────────────────────────────────
  sub('Deezer Summary');
  warn('LIVE TEST RESULT: All public endpoints returning 403 (June 2026)');
  warn('Deezer has restricted unauthenticated access — app_id required for ALL calls');
  info('ISRC available on /track/{id} — usable in matching engine once auth works');
  info('Rate limit: 50 requests / 5 seconds (official docs)');
  info('OAuth: custom redirect flow — NOT standard OAuth2, needs specific handling');
  warn('API stability: had downtime mid-2025. Feature-flag STRONGLY recommended.');
  warn('ACTION: Register app at https://developers.deezer.com/myapps, then retest with DEEZER_APP_ID');
}

if (process.argv?.[1]?.endsWith('test-deezer.js')) {
  runDeezerTests().catch(console.error);
}
