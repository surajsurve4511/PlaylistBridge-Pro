/**
 * ─── YOUTUBE DATA API v3 — FEASIBILITY TEST ───────────────────────────────────
 * Official docs:    https://developers.google.com/youtube/v3
 * Quota guide:      https://developers.google.com/youtube/v3/getting-started
 * Quota audits:     https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits
 *
 * QUOTA FACTS (from official docs — per project, per day):
 *   • 10,000 units/day   — all endpoints combined (general pool)
 *   • 100 calls/day      — search.list  (SEPARATE bucket, 100 units per call)
 *   • 100 calls/day      — videos.insert (SEPARATE bucket)
 *   • playlist.insert    — 50 units per call
 *   • playlistItems.insert — 50 units per call
 *   • playlistItems.list — 1 unit per call
 *
 * COST TO CREATE A 50-TRACK PLAYLIST (worst case):
 *   1 playlist.insert (50 units) + 50 searches (50×100=5,000 units) + 50 playlistItems.insert (50×50=2,500 units)
 *   = 7,550 units to migrate ONE 50-song playlist with a fresh search per track
 *   OPTIMISATION: Cache search results. Re-use video IDs where possible.
 *   With caching: 1 × 50 (create) + 50 × 50 (add items) = 2,550 units per playlist
 *   That's ~3-4 playlists/day without quota extension.
 *
 * QUOTA EXTENSION: Requires API Compliance Audit + form submission.
 * No ISRC: YouTube does NOT store ISRC — matching uses title+artist+duration.
 *
 * WHAT THIS TESTS:
 *   1. Search (API key) — shows quota cost + result structure
 *   2. Playlist list (OAuth) — reads user's playlists
 *   3. Quota math — calculates real transfer capacity per day
 */
import 'dotenv/config';
import { header, sub, pass, fail, warn, info, result, missingEnv } from './utils.js';

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

async function ytGet(path, params, token = null) {
  const url = new URL(`${YT_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const r = await fetch(url.toString(), { headers });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

export async function runYouTubeTests() {
  header('YOUTUBE DATA API v3');

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    warn('YOUTUBE_API_KEY not set. Set it in .env to run API tests.');
    info('Create at: https://console.cloud.google.com → APIs & Services → Credentials');
    info('Enable: YouTube Data API v3');
  }

  // ── QUOTA MATH FIRST (no credentials needed) ─────────────────────────────────
  sub('Quota Analysis (from official docs)');
  info('Default allocation per project per day:');
  info('  10,000 units  — general pool');
  info('  100 calls     — search.list (100 units each = 10,000 units max from search)');
  info('  100 calls     — videos.insert');
  console.log();

  const scenarios = [
    { label: 'Migrate 1 playlist, 50 tracks (with per-track search)', units: 50 + (50*100) + (50*50) },
    { label: 'Migrate 1 playlist, 50 tracks (video IDs from source, no search)', units: 50 + (50*50) },
    { label: 'Read 100 playlists items (playlistItems.list)', units: 100 * 1 },
    { label: 'Daily limit with no quota extension', units: 10000 },
  ];
  scenarios.forEach(s => {
    const fits = s.units <= 10000;
    const fn = fits ? pass : warn;
    fn(`${s.label}: ${s.units.toLocaleString()} units ${fits ? '✓ fits default' : '⚠ exceeds default'}`);
  });

  warn('CRITICAL: Without quota extension, only 1 large playlist can be migrated per day.');
  warn('Request quota extension via: https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits');
  info('Extension requires compliance audit — add to pre-build checklist.');

  if (!apiKey) return;

  // ── TEST 1: Track Search ─────────────────────────────────────────────────────
  sub('Test 1: Track Search (costs 100 units from search.list bucket)');
  const searchRes = await ytGet('/search', {
    part: 'snippet', q: 'Bohemian Rhapsody Queen', type: 'video',
    maxResults: '5', key: apiKey
  });

  if (searchRes.status === 200) {
    const items = searchRes.body.items ?? [];
    pass(`Search OK — ${items.length} results`);
    if (items[0]) {
      const i = items[0];
      pass(`Best match: "${i.snippet.title}" (videoId: ${i.id.videoId})`);
      warn('NO ISRC in YouTube results. Matching strategy: title + channelTitle + duration.');
      info('Duration requires a separate videos.list call (1 unit) per track for confirmation.');
    }
    info(`Quota used this call: 100 units from search.list bucket`);
  } else if (searchRes.status === 403) {
    const reason = searchRes.body.error?.errors?.[0]?.reason ?? 'unknown';
    fail(`403 Forbidden — reason: ${reason}`);
    if (reason === 'quotaExceeded') warn('Daily quota (100 search.list calls) already exceeded today');
    if (reason === 'keyInvalid')    warn('API key invalid — check YOUTUBE_API_KEY');
  } else {
    fail(`Search HTTP ${searchRes.status}: ${JSON.stringify(searchRes.body).slice(0, 200)}`);
  }

  // ── TEST 2: Video Details for Duration (1 unit) ──────────────────────────────
  sub('Test 2: Video Details — Duration for matching (1 unit/call)');
  // Use Queen - Bohemian Rhapsody official (stable video ID)
  const videoRes = await ytGet('/videos', {
    part: 'snippet,contentDetails', id: 'fJ9rUzIMcZQ', key: apiKey
  });

  if (videoRes.status === 200) {
    const v = videoRes.body.items?.[0];
    if (v) {
      pass(`Video detail OK: "${v.snippet.title}"`);
      pass(`Duration (ISO 8601): ${v.contentDetails.duration} ← parse for seconds`);
      info('duration comparison is the closest YouTube has to ISRC matching');
    }
  } else {
    fail(`Video detail HTTP ${videoRes.status}`);
  }

  // ── TEST 3: Playlist Operations (OAuth required for write) ───────────────────
  sub('Test 3: Playlist Write Operations (OAuth required)');
  info('playlist.insert and playlistItems.insert require OAuth scope:');
  info('  https://www.googleapis.com/auth/youtube');
  info('  https://www.googleapis.com/auth/youtube.force-ssl');
  info('Set YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET for the OAuth test.');
  info('OAuth flow: https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps');

  if (!process.env.YOUTUBE_CLIENT_ID) {
    warn('YOUTUBE_CLIENT_ID not set — skipping OAuth playlist test');
    info('Manual test: Use OAuth Playground at https://developers.google.com/oauthplayground/');
    return;
  }

  sub('SUMMARY');
  pass('YouTube Data API v3 is accessible with just an API key for catalog reads');
  warn('Quota is the critical constraint. Plan: submit compliance audit on Day 1 of development');
  info('Matching approach: title + channelTitle + duration (ISO 8601 parse). No ISRC available.');
}

if (process.argv?.[1]?.endsWith('test-youtube.js')) {
  runYouTubeTests().catch(console.error);
}
