/**
 * ─── AMAZON MUSIC — STATUS NOTE (no test script) ─────────────────────────────
 * Official docs: https://developer.amazon.com/docs/music/get_started_program-overview.html
 *
 * STATUS: CLOSED BETA / INVITE-ONLY as of June 2026.
 *
 * What the official docs say:
 *   • The Amazon Music API is currently in preview.
 *   • Access is granted on a case-by-case basis to selected partners.
 *   • No self-serve registration — requires contacting Amazon Business Development.
 *   • Docs describe an OAuth 2.0 flow with Login with Amazon (LWA).
 *   • Endpoint: https://api.amazon.com/music/...
 *   • Auth endpoint: https://www.amazon.com/ap/oa (LWA)
 *   • Scopes: music::profile, music::playback, music::playlists, music::catalog
 *
 * ACTION REQUIRED (Frank / Client):
 *   Email: digital-music-api@amazon.com or use the BD contact form on the docs page.
 *   Describe your use case (playlist migration SaaS). Approval can take weeks to months.
 *
 * No test script is provided because no credentials can be obtained without BD approval.
 * Once access is granted, the integration follows standard OAuth 2.0 (LWA flow).
 */
export function amazonMusicNote() {
  const { YELLOW, RED, CYAN, BOLD, RESET } = {
    YELLOW: '\x1b[33m', RED: '\x1b[31m', CYAN: '\x1b[36m',
    BOLD: '\x1b[1m', RESET: '\x1b[0m'
  };
  console.log(`\n${BOLD}${CYAN}══ AMAZON MUSIC ══${RESET}`);
  console.log(`  ${RED}✗${RESET} API is in CLOSED BETA — no self-serve access`);
  console.log(`  ${YELLOW}⚠${RESET} Contact Amazon BD: digital-music-api@amazon.com`);
  console.log(`  ${YELLOW}⚠${RESET} Describe use case. Approval timeline: weeks to months.`);
  console.log(`  ℹ Docs: https://developer.amazon.com/docs/music/get_started_program-overview.html`);
  console.log(`  ℹ Auth: OAuth 2.0 via Login with Amazon (LWA)`);
}
