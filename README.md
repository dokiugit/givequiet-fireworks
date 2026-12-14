# GiveQuiet — Fireworks Ultra-fast Buildathon (Indie, solo)

Anonymous giving agent: giver and receiver never learn each other's identity.
The system matches offers to needs, screens abuse, redacts identity, and
issues a one-time handover code.

## Run
```bash
npm test     # 4 functional tests
npm start    # http://localhost:3000  (PORT env to change)
```
Zero dependencies, Node >= 18. Demo seed data is fictional.

## How it works
- `src/safety.js` — deterministic screening (upfront-payment, identity/
  credential requests, prohibited goods, off-platform contact) + redaction
  of phone/email/URL/exact address before anything is shown to another user.
- `src/matching.js` — Indonesian free-text intake extraction (category,
  quantity, coarse area, urgency) and anonymous match scoring with reasons.
- `src/nexus.js` — optional Fireworks inference client, env-configured only
  (`FIREWORKS_API_KEY`, `FIREWORKS_MODEL`); honest local-rules fallback.
- `src/index.js` — HTTP API + mobile page: intake → matches → one-time
  handover code (only its SHA-256 hash is stored, 24h expiry) → confirm once.

## Buildathon disclosure (honest)
- Concept "GiveQuiet" and a plan/scaffold (README/PLAN/CHECKLIST, empty
  placeholders) existed from 13 Dec 2026. No implementation existed then.
- This implementation was written new on 15 Dec 2026 during the build period
  (14–20 Dec 2026). Track: Indie, solo. Model option: Nexus Auto — open
  weights only. See BUILD_LOG.md for the timestamped process, including
  Nexus account setup status and what each tool contributed.
- Limits: in-memory demo store, rule-based extraction, no photo verification,
  no real users yet. Judges: run `npm start`, submit an offer and a need in
  Indonesian, watch the match, issue and confirm a code.
