# Build brief for Nexus + Codex (15 Dec 2026)
Build a NEW GiveQuiet web app in this folder during the Fireworks Ultra-fast
Buildathon (Indie solo, Nexus Auto open weights only). Concept may be reused;
do not copy code from other GiveQuiet projects.

Requirements (Node >=18, zero external dependencies so it runs anywhere):
- src/safety.js: redact phone/email/URL/address-like identity from text;
  screen fraud/dangerous requests (deterministic rules + reasons).
- src/matching.js: extract structured intake (category, quantity, coarse
  location, urgency) from Indonesian free text; score offer<->need matches
  with anonymous reasons (no identity).
- src/nexus.js: optional Fireworks inference client configured only via env
  (FIREWORKS_API_KEY, FIREWORKS_MODEL); graceful local fallback when unset.
  Never hardcode secrets.
- src/index.js: HTTP server + single-page mobile UI + JSON API:
  POST /api/intake {kind: offer|need, text} -> structured + safety decision
  GET /api/matches -> anonymous matches with score/reasons
  POST /api/handover {matchId} -> one-time handover code (store only hash)
  POST /api/confirm {code} -> confirm once, reject reuse/expired
  Seed fictional demo data only. No real personal data.
- test/: node:test functional tests for safety, matching, handover reuse.
- Update README.md (how to run, architecture, Nexus usage, honest limits,
  prior-work disclosure: concept/scaffold/plan from 13 Dec, implementation
  built 15 Dec during event), CHECKLIST.md, package.json scripts (start/test).
- BUILD_LOG.md: timestamped log of what Nexus/Codex built vs other assistance.

Acceptance: `npm test` passes; `npm start` serves UI on PORT (default 3000);
demo flow offer -> need -> match -> code -> confirm works end to end.
