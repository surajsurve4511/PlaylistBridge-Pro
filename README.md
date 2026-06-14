# PlaylistBridge Pro

Cross-platform playlist transfer engine. Move playlists between TIDAL, YouTube Music, Apple Music, Deezer, Spotify, SoundCloud, and Amazon Music.

## Project Structure

```
music-sync/
├── api-tests/              # API feasibility test suite
│   ├── src/                # Individual platform test scripts
│   ├── .env.example        # Credential template
│   ├── package.json        # Dependencies
│   └── README.md           # Test setup & run instructions
│
├── docs/                   # Research & reference documents
│   ├── *.docx / *.html     # Proposals, feasibility reports
│   └── *.png               # Pricing & platform screenshots
│
├── proposals/              # Budget proposals & agreements
│   ├── Phase1_Final_Proposal_June2026.md
│   ├── Budget_Analysis_June2026.md
│   └── internal/           # Private developer documents (gitignored)
│
├── TIMELINE.md             # Chronological project activity log
└── README.md               # This file
```

## Quick Start — API Tests

```bash
cd api-tests
npm install
cp .env.example .env
# Fill in your credentials in .env
npm run test:all
```

## Platform Status

| Platform | Phase | Status |
|---|---|---|
| TIDAL | Phase 1 | ✅ Ready |
| YouTube Music | Phase 1 | ✅ Ready |
| Apple Music | Phase 1 | ✅ Ready |
| Deezer | Phase 1 | ⚠️ Geo-restricted (needs client registration) |
| Spotify | Phase 2 | ⚠️ Needs business entity + extended quota |
| SoundCloud | Phase 3 | 🔴 ToS blocks playlist transfer use case |
| Amazon Music | Phase 3+ | 🔴 Closed beta — no public API |

## Tech Stack (Production)

- **Frontend:** Next.js 15 on Vercel Pro
- **Backend:** Supabase Pro (Postgres + Auth + Edge Functions + Realtime)
- **Payments:** Paystack (subscriptions + webhooks)
- **CDN/DNS:** Cloudflare (free tier)
- **CI/CD:** GitLab (free tier)

## Links

- **Timeline:** [TIMELINE.md](TIMELINE.md)
- **Client Proposal:** [proposals/Phase1_Final_Proposal_June2026.md](proposals/Phase1_Final_Proposal_June2026.md)
- **Budget Analysis:** [proposals/Budget_Analysis_June2026.md](proposals/Budget_Analysis_June2026.md)
- **API Test Docs:** [api-tests/README.md](api-tests/README.md)
