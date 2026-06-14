# PlaylistBridge Pro — API Feasibility Test Suite

Practical test scripts for every music service API. All findings are sourced from **official developer documentation only** — no blogs, no community posts.

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the example env file
cp .env.example .env

# 3. Fill in your credentials (see notes per service below)
```

---

## Running Tests

```bash
# Run all services
npm run test:all

# Run individual services
npm run test:tidal        # ← start here, fastest to get credentials
npm run test:youtube      # ← just needs a Google Cloud API key
npm run test:deezer       # ← no credentials needed for catalog tests
npm run test:spotify
npm run test:soundcloud
npm run test:apple
```

---

## Credential Setup Per Service

### TIDAL ✅ (Phase 1 — easiest)
1. Go to https://developer.tidal.com/dashboard
2. Click "Create app" — free, instant
3. Copy Client ID and Client Secret → `.env`

### YouTube Music ✅ (Phase 1)
1. Go to https://console.cloud.google.com
2. Create a project → APIs & Services → Enable → "YouTube Data API v3"
3. Credentials → Create → API Key → `.env`
4. **Day 1 action**: Submit quota extension at
   https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits

### Deezer ✅ (Phase 1)
1. Go to https://developers.deezer.com/myapps
2. Create app — free, instant
3. Copy App ID and Secret → `.env`
4. Note: catalog search tests work WITHOUT credentials

### Apple Music ✅ (Phase 1 — client pays $99/yr)
1. Enroll in Apple Developer Program: https://developer.apple.com/programs/enroll/
2. Create MusicKit key at: https://developer.apple.com/account/resources/authkeys/list
3. Download the `.p8` file
4. Set `APPLE_TEAM_ID`, `APPLE_KEY_ID`, and paste full `.p8` content into `APPLE_PRIVATE_KEY`

### Spotify ⚠ (Phase 2 — read warning)
1. Register at: https://developer.spotify.com/dashboard
2. **Dev mode only**: 5 users max. App owner needs Spotify Premium.
3. **Extended quota** (required for production): Needs registered business entity + 250K MAU.
4. February 2026 change: Search limited to max 10 results per call.

### SoundCloud ⚠ (Phase 3 — commercial approval required)
1. Requires Artist Pro or higher SoundCloud account
2. Register app at: https://soundcloud.com/you/apps
3. **Commercial use requires written SoundCloud approval** — apply before building
4. Rate limits: 15,000 stream requests/24h · 50 OAuth token requests/12h

### Amazon Music 🔴 (Phase 3+ — closed beta)
- No self-serve access. Contact Amazon BD directly.
- Email: digital-music-api@amazon.com
- Start this process **immediately** — timeline is weeks to months.
- No test script — no access path exists without BD approval.

---

## Rate Limits Quick Reference (from official docs)

| Service | Rate Limit |
|---|---|
| Spotify | 30-second rolling window (count not disclosed) |
| TIDAL | Not disclosed — 429 backoff required |
| YouTube | 10,000 units/day · 100 search.list/day · 100 videos.insert/day |
| Deezer | **50 requests per 5 seconds** (enforced) |
| Apple Music | Not disclosed — 429 + Retry-After header |
| SoundCloud | 15,000 stream requests/24h · 50 OAuth requests/12h |
| Amazon Music | Unknown (no docs access) |

---

## ISRC Support Quick Reference

| Service | ISRC Available | Where |
|---|---|---|
| Spotify | ✅ Yes | `track.external_ids.isrc` |
| TIDAL | ✅ Yes | `track.attributes.isrc` |
| YouTube | ❌ No | Not stored — use title+artist+duration |
| Deezer | ✅ Yes | `track.isrc` on `/track/{id}` |
| Apple Music | ✅ Yes | `song.attributes.isrc` · supports `filter[isrc]` query |
| SoundCloud | ⚠ Partial | `track.publisher_metadata.isrc` (commercial tracks only) |
| Amazon Music | ❓ Unknown | No docs access |

---

## Matching Engine Priority (recommended)

```
1. ISRC exact match                → Confidence: EXACT (100)
2. Title + Artist exact match      → Confidence: HIGH  (90)
3. Title + Artist fuzzy match      → Confidence: MEDIUM (70)
4. Duration similarity ±3s         → Confidence: MEDIUM (60)
5. No match found                  → Manual review flag
```

YouTube (no ISRC): skip step 1, start from step 2.
SoundCloud: ISRC only available on ~40% of tracks (commercial uploads).
