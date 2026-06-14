/**
 * ─── PLAYLISTBRIDGE PRO — API FEASIBILITY TEST RUNNER ─────────────────────────
 * Runs all 6 service tests sequentially and prints a final summary report.
 *
 * Usage:
 *   node src/run-all.js
 *
 * Or run individually:
 *   node src/test-spotify.js
 *   node src/test-tidal.js
 *   node src/test-youtube.js
 *   node src/test-deezer.js
 *   node src/test-soundcloud.js
 *   node src/test-apple-music.js
 */
import 'dotenv/config';
import { runSpotifyTests }    from './test-spotify.js';
import { runTidalTests }      from './test-tidal.js';
import { runYouTubeTests }    from './test-youtube.js';
import { runDeezerTests }     from './test-deezer.js';
import { runSoundCloudTests } from './test-soundcloud.js';
import { runAppleMusicTests } from './test-apple-music.js';
import { amazonMusicNote }    from './amazon-music-note.js';

const GREEN = '\x1b[32m', RED = '\x1b[31m', YELLOW = '\x1b[33m';
const CYAN  = '\x1b[36m', BOLD = '\x1b[1m', RESET  = '\x1b[0m';

console.log(`\n${BOLD}${CYAN}╔══════════════════════════════════════════════════════╗${RESET}`);
console.log(`${BOLD}${CYAN}║   PlaylistBridge Pro — API Feasibility Test Suite     ║${RESET}`);
console.log(`${BOLD}${CYAN}╚══════════════════════════════════════════════════════╝${RESET}`);
console.log(`  Run date: ${new Date().toISOString()}`);
console.log(`  Copy .env.example to .env and fill in credentials before running.\n`);

const tests = [
  { name: 'Spotify',     fn: runSpotifyTests },
  { name: 'TIDAL',       fn: runTidalTests },
  { name: 'YouTube',     fn: runYouTubeTests },
  { name: 'Deezer',      fn: runDeezerTests },
  { name: 'SoundCloud',  fn: runSoundCloudTests },
  { name: 'Apple Music', fn: runAppleMusicTests },
];

for (const t of tests) {
  try {
    await t.fn();
  } catch (err) {
    console.log(`\n  ${RED}✗ ${t.name} test threw an error:${RESET} ${err.message}`);
  }
}

// Amazon Music — note only (closed beta, no test possible)
amazonMusicNote();

// ── FINAL SUMMARY TABLE ────────────────────────────────────────────────────────
console.log(`\n\n${BOLD}${CYAN}══════════════════════════════════════════════════════${RESET}`);
console.log(`${BOLD}  FEASIBILITY SUMMARY — OFFICIAL DOCS BASIS${RESET}`);
console.log(`${BOLD}${CYAN}══════════════════════════════════════════════════════${RESET}\n`);

const summary = [
  {
    service:  'TIDAL',
    phase:    'Phase 1',
    access:   '✅ Self-serve free',
    isrc:     '✅ Yes',
    rateLimit:'Not disclosed (backoff on 429)',
    notes:    'Most open API. Register at developer.tidal.com'
  },
  {
    service:  'YouTube Music',
    phase:    'Phase 1',
    access:   '✅ API key, free',
    isrc:     '❌ No — title+duration',
    rateLimit:'10,000 units/day · 100 search.list/day',
    notes:    'Request quota extension on Day 1. Critical constraint.'
  },
  {
    service:  'Apple Music',
    phase:    'Phase 1',
    access:   '✅ $99/yr Apple Dev',
    isrc:     '✅ Yes — filter[isrc]',
    rateLimit:'Not disclosed (429 backoff)',
    notes:    'Client pays Apple Dev Program. Best ISRC support.'
  },
  {
    service:  'Deezer',
    phase:    'Phase 1',
    access:   '⚠  Free but app_id now required even for catalog',
    isrc:     '✅ Yes — /track/{id}',
    rateLimit:'50 requests / 5 seconds',
    notes:    'LIVE TEST: 403 on all public endpoints (June 2026). Register app first.'
  },
  {
    service:  'Spotify',
    phase:    'Phase 2',
    access:   '⚠  5 users dev mode',
    isrc:     '✅ Yes — external_ids',
    rateLimit:'30s rolling (undisclosed count)',
    notes:    'Extended quota: registered org + 250K MAU required.'
  },
  {
    service:  'SoundCloud',
    phase:    'Phase 3',
    access:   '⚠  Artist Pro + approval',
    isrc:     '⚠  publisher_metadata only',
    rateLimit:'15K streams/24h · 50 OAuth/12h',
    notes:    'Commercial use needs written SoundCloud approval.'
  },
  {
    service:  'Amazon Music',
    phase:    'Phase 3+',
    access:   '🔴 Closed beta (BD only)',
    isrc:     '❓ Unknown (no docs access)',
    rateLimit:'Unknown',
    notes:    'Email digital-music-api@amazon.com immediately.'
  },
];

summary.forEach(s => {
  const phaseColor = s.phase === 'Phase 1' ? GREEN
    : s.phase === 'Phase 2' ? YELLOW
    : RED;
  console.log(`${BOLD}  ${s.service}${RESET}  [${phaseColor}${s.phase}${RESET}]`);
  console.log(`    Access:     ${s.access}`);
  console.log(`    ISRC:       ${s.isrc}`);
  console.log(`    Rate Limit: ${s.rateLimit}`);
  console.log(`    Note:       ${s.notes}`);
  console.log();
});

console.log(`${BOLD}  KEY ACTIONS BEFORE PHASE 1 BUILD:${RESET}`);
console.log(`  ${GREEN}1.${RESET} Register TIDAL app: https://developer.tidal.com/dashboard`);
console.log(`  ${GREEN}2.${RESET} Enable YouTube Data API v3 + submit quota extension form`);
console.log(`  ${GREEN}3.${RESET} Client purchases Apple Developer Program ($99/year)`);
console.log(`  ${GREEN}4.${RESET} Register Deezer app: https://developers.deezer.com/myapps`);
console.log(`  ${YELLOW}5.${RESET} Client contacts Amazon BD (email above) — start NOW`);
console.log(`  ${YELLOW}6.${RESET} Apply for SoundCloud commercial approval — start Week 1`);
console.log(`  ${YELLOW}7.${RESET} Register business entity before applying for Spotify extended quota`);
console.log();
