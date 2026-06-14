# PlaylistBridge Pro — Project Timeline

> A chronological log of all activities, decisions, agreements, and milestones.
> Updated as the project progresses.

---

## 📅 June 13, 2026 — Project Kickoff & Research

### Activities
- **Project directory created** — `Music Sync` workspace initialized
- **Client documents received:**
  - `PlaylistBridge_Proposal_v3_Final.docx` — Original proposal with $13,500 full-scope pricing
  - `api_feasibility_verified.html` — API feasibility research from official docs
  - `PlaylistBridge_API_Tests.zip` — Complete test suite for 7 music platform APIs
- **Project structure set up:**
  - Extracted test suite into `api-tests/`
  - Organized documents into `docs/`
  - Installed dependencies (`dotenv`)
  - Created `.env` from `.env.example`

### Key Decisions
- Client (Frank) confirmed **$3,000 USD fixed budget** for the project
- Developer (Suraj) accepted the budget constraint
- Agreed to prioritize Phase 1 platforms based on API readiness

---

## 📅 June 14, 2026 — API Verification & Budget Finalization

### Live API Tests Performed

| Platform | Result | Credential Source |
|---|---|---|
| **Spotify** | ✓ Token works, ✗ Search 403 (dev mode blocked) | Frank's client ID/secret |
| **YouTube** | ✓ Fully working — search, video details, quota verified | Suraj's Google Cloud API key |
| **Deezer** | ✓ Track detail + ISRC work, ⚠ Geo-blocked from India | No credentials (public endpoints) |
| **TIDAL** | ⏳ Not tested — credentials not yet obtained | Pending registration |
| **Apple Music** | ⏳ Not tested — MusicKit key not yet created | Apple Dev account exists |
| **SoundCloud** | 🔴 Not tested — needs Artist Pro ($99/yr) | Not purchased |
| **Amazon Music** | 🔴 Not testable — closed beta, no public API | No access path |

### Screenshots Collected & Verified
- Amazon Music Developer page — confirms closed beta status
- SoundCloud app registration — **ToS explicitly prohibits playlist transfer services**
- SoundCloud Artist Pro pricing — $99/yr (yearly) or $15.99/mo (monthly)
- SoundCloud available plans comparison
- Vercel pricing page — Hobby (free, personal only) vs Pro ($20/mo, commercial)
- Supabase pricing page — Free ($0) vs Pro ($25/mo)

### Documents Produced
- `Budget_Analysis_June2026.md` — Detailed budget breakdown with test results
- `Phase1_Final_Proposal_June2026.md` — **Client-facing proposal** ($3,000 fixed budget)
- `PRIVATE_Developer_Budget.md` — Internal developer financial analysis (not for client)
- `platform_status_and_budget.html` — Platform status grid with phased budget table

### Key Findings
1. **SoundCloud explicitly names "playlist or library transfer services" as prohibited** unless explicitly approved — this is a policy blocker, not a budget problem
2. **Amazon Music API is in closed beta** — no self-serve access regardless of budget
3. **Spotify dev mode is severely restricted** — 5 users max, search returns 403, extended quota requires registered business entity
4. **Deezer is geo-restricted from India** — Frank must register the app from his location
5. **Vercel Hobby plan cannot be used** — commercial SaaS requires Pro ($20/mo)
6. **Supabase Free plan pauses after 7 days** — production needs Pro ($25/mo)

### Budget Agreement

| Item | Amount |
|---|---|
| Total Client Budget | $3,000 USD (fixed) |
| Developer Fee | $2,150 |
| Infrastructure (12 months) | $552 |
| Contingency Buffer | $298 |
| Optional: Premium Tooling | +$300 (accelerates timeline from 14 → 10 weeks) |

### Work Schedule Agreement
- **3 hours/day, 5 days/week** (15 hrs/week)
- Sustainable pace — no overtime, no weekend work
- Phase 1 delivery: **10–14 weeks** depending on tooling option

### GitLab Repository Created
- Repo: `gitlab.com/surajsurve4511/music-sync`
- Branch: `main`
- Initial commit: 24 files (test suite, docs, screenshots)
- SSH push configured and verified

---

## ⏳ Pending — Actions Before Development Starts

| # | Action | Owner | Status |
|---|---|---|---|
| 1 | Frank reviews & approves Phase 1 proposal | Frank | ⬜ Pending |
| 2 | Contract signed | Both | ⬜ Pending |
| 3 | Advance payment ($750) received | Frank → Suraj | ⬜ Pending |
| 4 | Frank registers Deezer app (geo-blocked for Suraj) | Frank | ⬜ Pending |
| 5 | Frank decides on +$300 premium tooling option | Frank | ⬜ Pending |
| 6 | Register TIDAL developer app | Suraj | ⬜ Day 1 |
| 7 | Submit YouTube quota extension audit | Suraj | ⬜ Day 1 |
| 8 | Create Apple MusicKit key | Suraj | ⬜ Day 1 |
| 9 | Frank contacts Amazon Music BD | Frank | ⬜ Immediately |
| 10 | Frank applies for SoundCloud commercial approval | Frank | ⬜ Week 1 |
| 11 | Frank registers legal business entity (for Spotify Phase 2) | Frank | ⬜ Before Phase 2 |

---

## 📋 Milestone Tracker

| Milestone | Deliverable | Target | Payment | Status |
|---|---|---|---|---|
| **M0** | Contract signed | Before code | $750 (25%) | ⬜ |
| **M1** | Supabase + Vercel live, CI/CD working | Week 2 | $500 (17%) | ⬜ |
| **M2** | First working transfer: TIDAL → YouTube | Week 6 | $750 (25%) | ⬜ |
| **M3** | All Phase 1 services + Paystack + dashboard | Week 12 | $700 (23%) | ⬜ |
| **M4** | Production launch + 1 week stability | Week 14 | $300 (10%) | ⬜ |

---

## 📝 Agreement History

### Agreement #1 — Budget & Scope (June 14, 2026)
- **Budget:** $3,000 USD fixed
- **Scope:** Phase 1 MVP — TIDAL, YouTube Music, Apple Music, Deezer (conditional)
- **Excluded:** Spotify (Phase 2), SoundCloud (Phase 3), Amazon Music (Phase 3+)
- **Hosting:** 15 months post-launch included in budget
- **Tolerance:** ±10% ($2,700–$3,300)
- **Status:** ⬜ Awaiting Frank's approval

---

*This timeline is updated with each significant project activity. All entries are dated and permanent — nothing is deleted, only appended.*
