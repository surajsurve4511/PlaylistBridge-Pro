/**
 * ─── SOUNDCLOUD API — FEASIBILITY TEST ────────────────────────────────────────
 * Official docs:    https://developers.soundcloud.com/docs
 * Register:         https://soundcloud.com/you/apps
 *
 * KNOWN CONSTRAINTS (from official docs):
 *   • Registration requires a SoundCloud account with Artist or Pro tier
 *   • Rate limits (from official API docs):
 *       - 15,000 stream URL requests per 24 hours per app
 *       - 50 Connect (OAuth token) requests per 12 hours per app
 *       - General API calls: not numerically disclosed; returns 429 on excess
 *   • Commercial use: Requires explicit written approval from SoundCloud
 *   • OAuth 2.0: standard Authorization Code flow
 *   • Token endpoint:  https://api.soundcloud.com/oauth2/token
 *   • API base:        https://api.soundcloud.com
 *   • Public endpoints: /tracks/search, /users/{id}, /playlists/{id} (public ones)
 *   • ISRC: Available on track objects where rights data is provided
 *
 * WHAT THIS TESTS:
 *   1. Public track search (no auth) — confirms API is reachable
 *   2. Track detail + ISRC check
 *   3. OAuth endpoint availability check
 *   4. Playlist read structure
 *   5. Authenticated user endpoints (if credentials provided)
 */
import 'dotenv/config';
import { header, sub, pass, fail, warn, info, result, missingEnv } from './utils.js';

const BASE = 'https://api.soundcloud.com';

async function scGet(path, token = null) {
  const headers = {
    'Accept': 'application/json; charset=utf-8',
    ...(token ? { 'Authorization': `OAuth ${token}` } : {})
  };
  // Public endpoints use client_id as query param
  const sep = path.includes('?') ? '&' : '?';
  const clientId = process.env.SC_CLIENT_ID;
  const url = `${BASE}${path}${clientId && !token ? `${sep}client_id=${clientId}` : ''}`;
  const r = await fetch(url, { headers });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

async function getToken() {
  const r = await fetch(`${BASE}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
    body: new URLSearchParams({
      client_id:     process.env.SC_CLIENT_ID,
      client_secret: process.env.SC_CLIENT_SECRET,
      grant_type:    'client_credentials'
    })
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

export async function runSoundCloudTests() {
  header('SOUNDCLOUD API');

  // ── TEST 1: Unauthenticated Search ────────────────────────────────────────────
  sub('Test 1: Track Search (public endpoint)');
  info('Testing if SC API is reachable without credentials first...');

  // Check if API base is reachable
  const pingRes = await fetch(`${BASE}/tracks?q=bohemian+rhapsody&limit=3`, {
    headers: { 'Accept': 'application/json' }
  });

  if (pingRes.status === 401 || pingRes.status === 403) {
    warn(`HTTP ${pingRes.status} — SoundCloud now requires client_id even for reads`);
    info('API is reachable but credentials required. Proceeding with credential tests...');
  } else if (pingRes.status === 200) {
    const body = await pingRes.json().catch(() => ({}));
    pass(`Public search reachable — HTTP 200`);
    if (body.collection?.length) {
      const t = body.collection[0];
      pass(`Track: "${t.title}" by ${t.user?.username}`);
      info(`ISRC field: ${t.publisher_metadata?.isrc ?? 'NOT present in search results'}`);
    }
  } else {
    fail(`Unexpected HTTP ${pingRes.status}`);
  }

  if (!process.env.SC_CLIENT_ID) {
    warn('SC_CLIENT_ID not set. Set it in .env to run authenticated tests.');
    info('⚠  Registration requires an Artist or Pro SoundCloud account');
    info('Register at: https://soundcloud.com/you/apps');
    info('Commercial use requires explicit SoundCloud written approval');

    sub('SoundCloud Rate Limits (from official docs)');
    info('  15,000 stream URL requests per 24 hours per app');
    info('  50 OAuth Connect (token) requests per 12 hours per app');
    info('  General call rate: not disclosed; 429 returned on excess');
    return;
  }

  // ── TEST 2: Client Credentials Token ─────────────────────────────────────────
  sub('Test 2: Client Credentials Token');
  const tokenRes = await getToken();

  if (tokenRes.status === 200 && tokenRes.body.access_token) {
    pass(`Token acquired — token_type: ${tokenRes.body.token_type}`);
    const token = tokenRes.body.access_token;

    // ── TEST 3: Authenticated Track Search ──────────────────────────────────────
    sub('Test 3: Authenticated Track Search + ISRC');
    const searchRes = await scGet('/tracks?q=bohemian+rhapsody&limit=3', token);

    if (searchRes.status === 200) {
      const tracks = searchRes.body?.collection ?? searchRes.body;
      const list = Array.isArray(tracks) ? tracks : [];
      pass(`Search OK — ${list.length} tracks`);

      if (list.length > 0) {
        const t = list[0];
        pass(`Track: "${t.title}" by ${t.user?.username}`);
        pass(`Duration: ${Math.round((t.duration ?? 0) / 1000)}s`);
        const isrc = t.publisher_metadata?.isrc ?? t.isrc;
        if (isrc) {
          pass(`ISRC: ${isrc} ← available for matching`);
        } else {
          warn('ISRC not present — many SoundCloud tracks are user-uploads without publisher metadata');
          info('Matching strategy: title + username + duration similarity');
        }
      }
    } else {
      fail(`Authenticated search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body).slice(0, 200)}`);
    }

    // ── TEST 4: User Playlists (sets in SC terminology) ──────────────────────────
    sub('Test 4: User Playlists (sets)');
    const meRes = await scGet('/me', token);
    if (meRes.status === 200 && meRes.body.id) {
      pass(`Authenticated user: ${meRes.body.username} (id: ${meRes.body.id})`);
      info(`Track count: ${meRes.body.track_count}`);
      info(`Followers: ${meRes.body.followers_count}`);

      const setsRes = await scGet('/me/playlists?limit=3', token);
      if (setsRes.status === 200) {
        const sets = setsRes.body?.collection ?? setsRes.body ?? [];
        pass(`Playlists (sets) OK — ${Array.isArray(sets) ? sets.length : '?'} found`);
      } else {
        fail(`Playlists HTTP ${setsRes.status}`);
      }
    } else {
      fail(`/me failed: HTTP ${meRes.status}`);
    }

    // ── TEST 5: Create Playlist (write test) ──────────────────────────────────
    sub('Test 5: Playlist Create (write scope check)');
    info('Creating a test playlist to confirm write permissions...');
    const createRes = await fetch(`${BASE}/playlists`, {
      method: 'POST',
      headers: {
        'Authorization': `OAuth ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        playlist: {
          title: '[PlaylistBridge Test] DELETE ME',
          sharing: 'private'
        }
      })
    });
    const createBody = await createRes.json().catch(() => ({}));

    if (createRes.status === 201 || createRes.status === 200) {
      pass(`Playlist create OK — ID: ${createBody.id}`);
      pass('Write access confirmed for this account');
      warn('⚠  Commercial use of this write access requires SoundCloud written approval');

      // Clean up
      if (createBody.id) {
        const delRes = await fetch(`${BASE}/playlists/${createBody.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `OAuth ${token}` }
        });
        if (delRes.status === 200 || delRes.status === 204) {
          info('Test playlist deleted (cleanup done)');
        }
      }
    } else {
      fail(`Playlist create HTTP ${createRes.status}: ${JSON.stringify(createBody).slice(0, 200)}`);
      if (createRes.status === 403) {
        warn('403 = commercial write may require SoundCloud partner approval');
      }
    }

  } else if (tokenRes.status === 401) {
    fail(`Token failed — 401: Invalid credentials`);
    warn('Check SC_CLIENT_ID and SC_CLIENT_SECRET in .env');
  } else {
    fail(`Token HTTP ${tokenRes.status}: ${JSON.stringify(tokenRes.body).slice(0, 200)}`);
  }

  // ── SUMMARY ───────────────────────────────────────────────────────────────────
  sub('SoundCloud Summary');
  info('Rate limits: 15,000 stream requests/24h · 50 OAuth connects/12h');
  info('ISRC: only on tracks with publisher_metadata (commercial releases only)');
  warn('Commercial use of API requires explicit written approval from SoundCloud');
  warn('Most SoundCloud content is user-uploaded — ISRC coverage is sparse');
  warn('ACTION: Apply for commercial API approval before building SoundCloud integration');
}

if (process.argv?.[1]?.endsWith('test-soundcloud.js')) {
  runSoundCloudTests().catch(console.error);
}
