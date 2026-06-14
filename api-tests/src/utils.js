// ─── Shared test utilities ────────────────────────────────────────────────────
export const GREEN = '\x1b[32m', RED = '\x1b[31m', YELLOW = '\x1b[33m',
             CYAN  = '\x1b[36m', BOLD = '\x1b[1m',  RESET  = '\x1b[0m';

export function pass(msg)  { console.log(`  ${GREEN}✓${RESET} ${msg}`); }
export function fail(msg)  { console.log(`  ${RED}✗${RESET} ${msg}`); }
export function warn(msg)  { console.log(`  ${YELLOW}⚠${RESET} ${msg}`); }
export function info(msg)  { console.log(`  ${CYAN}ℹ${RESET} ${msg}`); }
export function header(svc){ console.log(`\n${BOLD}${CYAN}══ ${svc} ══${RESET}`); }
export function sub(msg)   { console.log(`\n  ${BOLD}${msg}${RESET}`); }

export function result(label, data) {
  const preview = JSON.stringify(data).slice(0, 120);
  console.log(`  ${YELLOW}→${RESET} ${label}: ${preview}...`);
}

export function missingEnv(vars) {
  const missing = vars.filter(v => !process.env[v]);
  if (missing.length) {
    missing.forEach(v => warn(`Missing env: ${v}`));
    return true;
  }
  return false;
}

export async function httpGet(url, headers = {}) {
  const r = await fetch(url, { headers });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

export async function httpPost(url, headers = {}, body = '') {
  const r = await fetch(url, { method: 'POST', headers, body });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
