# PlaylistBridge Pro — Final Project Proposal & Budget

> **Prepared for:** Frank
> **Prepared by:** Suraj Surve
> **Date:** June 14, 2026
> **Budget:** $3,000 USD (fixed)

---

## 1. API Verification — Live Test Results

Before writing a single line of production code, every platform API was tested against **official documentation and live endpoints** with real credentials. These are not estimates — these are verified facts.

### Platform Readiness Matrix

| # | Platform | Phase | Status | ISRC Support | Rate Limit | Blocker |
|---|---|---|---|---|---|---|
| 1 | **TIDAL** | Phase 1 | ✅ Ready | ✅ Yes | Not disclosed (429 backoff) | None — register in 5 min |
| 2 | **YouTube Music** | Phase 1 | ✅ Ready | ❌ No (title+artist+duration) | 10K units/day · 100 searches/day | Quota extension audit needed Day 1 |
| 3 | **Apple Music** | Phase 1 | ✅ Ready | ✅ Best — `filter[isrc]` | Dynamic (X-Rate-Limit header) | MusicKit key needed (account exists) |
| 4 | **Deezer** | Phase 1 | ⚠️ Conditional | ✅ Yes | 50 req / 5 seconds | Geo-blocked from India — Frank must register app |
| 5 | **Spotify** | Phase 2 | ⚠️ Conditional | ✅ Yes | 30s rolling window | Needs registered business entity + extended quota |
| 6 | **SoundCloud** | Phase 3 | 🔴 Blocked | ⚠️ Partial (~40% tracks) | 15K streams/24h | **ToS explicitly prohibits playlist transfer** |
| 7 | **Amazon Music** | Phase 3+ | 🔴 Blocked | ❓ Unknown | Unknown | **Closed beta — no public API exists** |

---

### Live Test Evidence

#### Spotify (Tested June 14, 2026)
```
✓ Client Credentials Token — acquired successfully (expires: 3600s)
✗ Catalog Search — HTTP 403 (dev mode restriction)
✗ Track Detail — HTTP 403 (same restriction)
ℹ Dev Mode: maximum 5 allowlisted users
ℹ Extended quota requires: registered business entity
ℹ Feb 2026 change: search results capped at 10 per call (was 50)
```
**Finding:** Spotify token flow works, but Dev Mode blocks all meaningful operations. Extended quota application requires a registered legal business entity — this is Frank's action item, not a development task.

#### YouTube Data API v3 (Tested June 14, 2026)
```
✓ Track Search — 5 results returned for "Bohemian Rhapsody"
✓ Video Detail — duration retrieved (PT6M, ISO 8601 format)
✓ Quota math: 1 playlist × 50 tracks = 7,550 units → fits 10K daily limit
⚠ CRITICAL: 100 search.list calls/day is a SEPARATE pool from the 10K units
⚠ No ISRC available — matching uses title + artist + duration comparison
```
**Finding:** Fully operational. The 100 search/day cap means only ~2 large playlists can be matched per day at default quota. Compliance audit application should be submitted on Day 1 of development.

#### Deezer (Tested June 14, 2026)
```
✓ Track Detail — ISRC field confirmed: "DEBL61370060"
✓ Artist Lookup — Queen (12.7M followers)
✓ Rate Limit Probe — 15/15 sequential requests passed
✓ OAuth Endpoint — reachable (HTTP 200)
⚠ All public endpoints now require app_id (June 2026 change)
⚠ App registration is geo-restricted from India
```
**Finding:** API is functional but requires an `app_id` for all requests (changed June 2026). Registration is geo-blocked from India — **Frank needs to register the Deezer app from his location** and share the credentials.

#### SoundCloud (Not Tested — Access Blocked)
From their official app registration page:

> *"Generally, our public APIs cannot be used for commercial use cases... Playlist or library transfer services (unless explicitly approved by SoundCloud)"*

**Finding:** SoundCloud's own Terms of Service **explicitly name playlist/library transfer services as a prohibited use case**. This is not a budget problem — it's a policy blocker. Even with Artist Pro ($99/yr) purchased, they may reject the application. This requires Frank to negotiate directly with SoundCloud for explicit written approval before any development begins.

#### Amazon Music (Not Tested — No Access Path)
From their official developer page:

> *"Important: These Amazon Music APIs are currently in a closed Beta. Please check back soon for updates."*

**Finding:** No self-serve access exists. No API documentation is publicly available. The only path is contacting Amazon Business Development at digital-music-api@amazon.com. Timeline for BD response: weeks to months. **This cannot be integrated regardless of budget** until Amazon opens access.

---

## 2. Critical Insight for Frank

> **5 out of 7 platforms are achievable. 2 are blocked by platform policies — not by budget or development time.**

| Category | Platforms | What's Needed |
|---|---|---|
| **Build-ready now** | TIDAL, YouTube, Apple Music | Credentials in hand or 5-min registration |
| **Needs Frank's action** | Deezer, Spotify | Deezer: register app (geo-blocked for dev). Spotify: register business entity |
| **Blocked by platform policy** | SoundCloud, Amazon Music | SoundCloud: ToS prohibits this use case. Amazon: closed beta. |

No amount of budget or development time can accelerate SoundCloud approval or Amazon's beta opening. These are Phase 3 items that depend entirely on external approvals.

---

## 3. Budget Breakdown — $3,000 Fixed

### 3.1 Infrastructure Costs (Non-Negotiable)

These are the hard costs to run PlaylistBridge as a production SaaS:

| Service | Plan | Monthly | Annual | Notes |
|---|---|---|---|---|
| **Vercel** | Pro | $20 | $240 | Commercial SaaS requires Pro (Hobby = personal use only) |
| **Supabase** | Pro | $25 | $300 | Production needs Pro (Free plan pauses after 7 days inactivity, no backups) |
| **Cloudflare** | Free | $0 | $0 | DNS, CDN, DDoS — free tier is sufficient |
| **Sentry** | Free | $0 | $0 | Error monitoring — free tier |
| **GitLab** | Free | $0 | $0 | Code repo + CI/CD pipeline (400 min/mo) |
| **Domain** (.com) | — | ~$1 | ~$12 | Annual registration |
| **Apple Developer** | — | — | $0 | Already paid by Frank — not from this budget |
| **TOTAL** | | **$46/mo** | **$552/yr** | |

### 3.2 Budget Allocation

| Category | Amount | % |
|---|---|---|
| **Developer Fee** | **$2,150** | 71.7% |
| **Infrastructure** (12 months hosting) | **$552** | 18.4% |
| **Contingency Buffer** | **$298** | 9.9% |
| **TOTAL** | **$3,000** | 100% |

### 3.3 Optional Accelerator — Premium Development Tooling

There is an option to accelerate the development timeline significantly:

| Option | Tooling Cost | Who Pays | Phase 1 Timeline |
|---|---|---|---|
| **Option A: Standard** | $0 extra | Developer absorbs | **14–16 weeks** |
| **Option B: Accelerated** | +$300 (one-time) | Frank pays separately | **10–11 weeks** |

**What the $300 covers:** Premium development environment and tooling licenses for 3 months that significantly speed up integration development, testing, and code generation workflows.

> If Frank chooses Option A, the project is delivered on the same quality — just on a longer timeline because standard tooling requires more manual iteration cycles.

---

## 4. Development Timeline

### Work Schedule
- **Daily:** 3 hours focused development
- **Weekly:** 5 working days (Mon–Fri)
- **Weekly output:** 15 hours/week
- **No weekend or overtime work** — sustainable pace delivery

### Phase 1 — Core MVP (3–4 Platforms)

**Scope:** TIDAL + YouTube Music + Apple Music + Deezer (if Frank registers app)

| Week | Deliverable | Hours |
|---|---|---|
| **Week 1–2** | Supabase schema, auth, Vercel deployment, CI/CD pipeline | 30 |
| **Week 3–4** | TIDAL integration — OAuth, search, match, transfer | 30 |
| **Week 5–7** | YouTube Music integration — search, duration match, playlist write | 35 |
| **Week 7–9** | Apple Music integration — JWT auth, ISRC match, catalog search | 30 |
| **Week 9–10** | Matching engine — ISRC exact + title/artist fuzzy + duration | 20 |
| **Week 10–11** | User dashboard — transfer UI, progress tracking, history | 20 |
| **Week 11–12** | Paystack payments — subscription plans, webhook handling | 15 |
| **Week 12–13** | Deezer integration (if credentials available from Frank) | 18 |
| **Week 13–14** | Testing, bug fixes, production hardening | 15 |
| | **TOTAL** | **~213 hours** |

#### Timeline Summary

| Option | Weekly Hours | Duration | Delivery Date |
|---|---|---|---|
| **Option A (Standard)** | 15 hrs/wk | ~14 weeks | Late September 2026 |
| **Option B (Accelerated)** | 15 hrs/wk | ~10 weeks | Late August 2026 |

> Note: Option B is faster not because of more hours — it's the same 15 hrs/wk. The premium tooling accelerates each hour's output by reducing iteration cycles.

### Phase 2 — Spotify + Advanced Features (Future, Separate Budget)

| Deliverable | Est. Hours | Est. Cost |
|---|---|---|
| Spotify integration (after business entity + quota approval) | 35 | $630 |
| Auto-sync engine (scheduled playlist sync) | 25 | $450 |
| Admin dashboard | 15 | $270 |
| **Phase 2 Total** | **75 hrs** | **~$1,350** |

**Prerequisites (Frank's responsibility):**
1. Register a legal business entity
2. Apply for Spotify extended quota (response time: discretionary, no guaranteed timeline)

### Phase 3 — Conditional Platforms (Future, Separate Budget)

| Deliverable | Est. Hours | Est. Cost | Prerequisite |
|---|---|---|---|
| SoundCloud integration | 25 | $450 | SoundCloud grants explicit written approval |
| Amazon Music integration | 25 | $450 | Amazon opens beta / grants BD access |
| Universal playlist links | 15 | $270 | Phase 1 complete |
| **Phase 3 Total** | **65 hrs** | **~$1,170** | All prerequisites met by Frank |

---

## 5. Project Lifespan — How Long Does $3,000 Keep It Live?

### Monthly Running Cost After Launch

| Item | Monthly |
|---|---|
| Vercel Pro | $20 |
| Supabase Pro | $25 |
| Domain (amortized) | $1 |
| **Total** | **$46/month** |

### Runway Calculation

```
Total Budget:                          $3,000
Developer Fee:                        -$2,150
Domain Registration:                     -$12
────────────────────────────────────────────
Available for Hosting:                   $838

Development Period (3 months):     3 × $45 = -$135
────────────────────────────────────────────
Available for Post-Launch Hosting:       $703

Post-Launch Runway: $703 ÷ $46/mo  ≈  15 months
```

> **With Option A (Standard, 14 weeks dev):**
> Dev period infra: 3.5 months × $45 = $158
> Post-launch runway: ($838 - $158) ÷ $46 ≈ **14.8 months** → **~15 months**

> **With Option B (Accelerated, 10 weeks dev):**
> Dev period infra: 2.5 months × $45 = $113
> Post-launch runway: ($838 - $113) ÷ $46 ≈ **15.8 months** → **~16 months**

### Summary

| Metric | Option A (Standard) | Option B (Accelerated) |
|---|---|---|
| Development duration | 14 weeks | 10 weeks |
| Total project lifespan | **~18 months** | **~18.5 months** |
| Post-launch runway | **~15 months** | **~16 months** |
| Monthly cost after runway | $46/month | $46/month |

---

## 6. Revenue Break-Even — When Does the Project Pay for Itself?

After the hosting budget runs out, PlaylistBridge needs to generate **$46/month** to stay alive:

| Subscription Price | Paying Users Needed | After Paystack Fees (3.9% intl) |
|---|---|---|
| $1.99/month | 24 users | 25 users |
| $4.99/month | 10 users | 10 users |
| $9.99/month | 5 users | 5 users |

> **With just 10 paying subscribers at $4.99/month, PlaylistBridge becomes self-sustaining indefinitely.**

---

## 7. Budget Tolerance & Risk Buffer

### The $298 Contingency Covers

| Scenario | Est. Cost | Buffer After |
|---|---|---|
| Supabase egress/storage overage (2 months) | ~$20 | $278 |
| Vercel function invocation overage (2 months) | ~$20 | $258 |
| Domain renewal price change | ~$5 | $253 |
| Emergency debugging / hotfix hours (14 hrs) | $252 | $1 |

### Tolerance Statement for Frank

> **"The project budget is $3,000 with a ±10% tolerance ($2,700 – $3,300). The core commitment of $2,700 covers development + 12 months of hosting. The remaining $300 is contingency for infrastructure overages and unexpected costs. If no overages occur, the hosting runway extends by ~6 additional months."**

### What Could Push Past $3,000

| Risk | Likelihood | Extra Cost | Mitigation |
|---|---|---|---|
| Supabase compute upgrade (>200 concurrent users) | LOW (at launch) | +$15/mo | Not needed for MVP traffic |
| Vercel bandwidth spike (viral traffic) | LOW | +$5–20/mo | Spend cap enabled |
| Additional platform integrations | CERTAIN (future) | $450–1,350 | Separate Phase 2/3 budget |
| Apple Dev renewal (Year 2) | CERTAIN | $99/yr | Frank's direct expense |

---

## 8. What Frank Gets for $3,000

### ✅ Included

| Feature | Detail |
|---|---|
| **TIDAL integration** | Full — search, ISRC match, playlist read/write |
| **YouTube Music integration** | Full — search, duration match, playlist create |
| **Apple Music integration** | Full — JWT auth, ISRC lookup via `filter[isrc]`, catalog search |
| **Deezer integration** | Full — if Frank registers app (geo-blocked for developer) |
| **ISRC + Fuzzy matching engine** | Multi-strategy: ISRC exact → title+artist → fuzzy → duration |
| **User dashboard** | Transfer initiation, progress tracking, history |
| **Supabase backend** | Auth, database, Edge Functions, real-time |
| **Vercel deployment** | Production Next.js with CDN, API routes |
| **Paystack payments** | Subscription billing, webhook handling |
| **Cloudflare** | DNS, CDN, DDoS protection |
| **15 months post-launch hosting** | Included in the $3,000 |

### ❌ Not Included (Future Phases — Separate Budget)

| Feature | Why | Est. Future Cost |
|---|---|---|
| Spotify integration | Needs registered business entity + extended quota | ~$630 |
| SoundCloud integration | ToS explicitly prohibits this use case | ~$450 (if approved) |
| Amazon Music | Closed beta — no public API | ~$450 (if opened) |
| Auto-sync engine | Phase 2 feature | ~$450 |
| Admin dashboard | Phase 2 feature | ~$270 |
| Universal playlist links | Phase 3 feature | ~$270 |

### Total Cost for All 7 Platforms (Lifetime)

| Phase | Cost | Cumulative |
|---|---|---|
| **Phase 1 (this contract)** | **$3,000** | $3,000 |
| Phase 2 (Spotify + features) | ~$1,350 | $4,350 |
| Phase 3 (SoundCloud + Amazon + links) | ~$1,170 | $5,520 |
| Year 2 hosting (12 months) | $552 | $6,072 |
| **Grand Total (all platforms, 2 years)** | | **~$6,100** |

---

## 9. Milestone Payment Schedule

| Milestone | Trigger | Amount | Cumulative |
|---|---|---|---|
| **M0** | Contract signed | $750 (25%) | 25% |
| **M1** | Supabase + Vercel live, CI/CD pipeline working | $500 (17%) | 42% |
| **M2** | First working transfer: TIDAL → YouTube Music | $750 (25%) | 67% |
| **M3** | All Phase 1 services + Paystack + dashboard deployed | $700 (23%) | 90% |
| **M4** | Production launch + 1 week stability period | $300 (10%) | 100% |
| **TOTAL** | | **$3,000** | 100% |

---

## 10. Pre-Build Actions — Frank's Checklist

These actions must happen **before or during Week 1** of development:

| # | Action | Owner | When | Status |
|---|---|---|---|---|
| 1 | Register TIDAL developer app (developer.tidal.com) | Suraj | Day 1 | ⬜ |
| 2 | Enable YouTube Data API v3 + submit quota extension form | Suraj | Day 1 | ⬜ |
| 3 | Create Apple MusicKit key (account exists) | Suraj | Day 1 | ⬜ |
| 4 | Register Deezer app from supported country | **Frank** | Week 1 | ⬜ |
| 5 | Contact Amazon Music BD (digital-music-api@amazon.com) | **Frank** | Immediately | ⬜ |
| 6 | Apply for SoundCloud commercial API approval | **Frank** | Week 1 | ⬜ |
| 7 | Register legal business entity (for Spotify Phase 2) | **Frank** | Before Phase 2 | ⬜ |
| 8 | Sign contract + process advance payment | **Both** | Before code starts | ⬜ |

---

## 11. Summary — The Honest Picture

| Question | Answer |
|---|---|
| **Can $3,000 build all 7 platforms?** | No. It builds 3–4 platforms (Phase 1 MVP) with 15 months of hosting. |
| **Can all 7 platforms ever be built?** | 5 yes. SoundCloud and Amazon are blocked by their own policies. |
| **What does Frank get for $3,000?** | Production SaaS with TIDAL + YouTube + Apple Music (+Deezer if registered), matching engine, payments, dashboard, 15 months hosting. |
| **Budget tolerance?** | ±10% ($2,700–$3,300). Core at $2,700, buffer of $300. |
| **How long does it stay live?** | ~15 months after launch on this budget. Then $46/month from revenue. |
| **Break-even?** | 10 users at $5/month covers all hosting costs indefinitely. |
| **Full platform cost?** | ~$6,100 across all phases over 2 years. |
| **Delivery timeline?** | 14 weeks (standard) or 10 weeks (+$300 premium tooling). |

---

*Ready to start on contract signing and advance payment. Happy to schedule a call to finalise scope and payment schedule.*

**Suraj Surve**
surajsurve02022@gmail.com | +91 9766966511 | linkedin.com/in/suraj-surve-327207235
