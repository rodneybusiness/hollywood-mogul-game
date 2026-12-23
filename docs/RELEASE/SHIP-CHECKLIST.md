# Definition of Sellable — gate record (BUILD-PLAN §1)

Dated 2026-07-03, v3.0.0, evidence per line. UNCHECKED items are the
human/elapsed-time gates that block the actual launch.

- [x] Zero S0 findings open; zero uncaught exceptions across the hostile
      protocol — Playwright hostile pass clean incl. console (Phases 1–5
      PR records); error boundary + copyable bug reports live.
- [x] Simulation gates — tests/sim/balance-gates.test.js (7 gates, green
      in CI-equivalent `npm test`): passivity dies, random usually dies,
      cautious viable-but-precarious, prestige survives with danger,
      no one cash-unconstrained before 1945, loan exploit never best.
- [ ] Blind first-hour test 4/5 fresh players — **outstanding human
      gate**; protocol ready in docs/RELEASE/beta-protocol.md.
- [x] Full campaign playable start→end — sim: 98-film campaigns to the
      Jan 1950 epilogue across strategies/seeds; no interaction-free
      dead-zone mechanism remains (weekly events + monthly pipeline).
- [x] Real audio — an original recorded score and thirty-three effects
      replaced the generative one in December 2026. Mute and volume act on
      whatever is playing (tests/sim/presentation.test.js). Credits in
      assets/CREDITS.txt.
- [x] Save round-trip + v2→v3 migration + quota safety —
      tests/save-load.test.js (54 tests) + 12-year campaign round-trip.
- [x] Fully offline — fonts self-hosted; zero external requests
      (tests/sim/presentation.test.js pins it).
- [ ] Legal pass on the fictionalized roster and the dated news — packet
      ready (docs/FICTIONALIZATION-MAP.md, docs/NEWS-SOURCES.md); **counsel
      review outstanding** (budgeted $500–1,500). tests/sim/naming.test.js
      keeps the real names off the roster and the slate, and every news line
      in the source list.
- [~] Browser matrix — Chromium throughout. Firefox 162 and WebKitGTK
      2.52.6 ran the trailer, newsreel, premiere, Academy evening, event
      slips and sound with no page errors (December 2026). **Safari on a Mac
      and an iPhone, Edge, and frame rate on ordinary graphics hardware are
      outstanding.** The build container has no graphics card.
- [ ] AI disclosure — the art, the score and much of the writing are
      generated. Both stores ask (docs/ART-AND-SOUND.md). **Copyright
      position on generated art belongs in the counsel review.**
- [ ] Palace painting — the generator behind assets/images/palace.webp was
      never recorded. Establish it or repaint it.
- [ ] Private repository — the GitHub repository is public, so anyone can
      download the whole game for nothing. Make it private before charging.
- [x] Ship hygiene — version display, CHANGELOG v3.0.0, release console
      gating, crash-report copy button, web package builds
      (scripts/build-web.sh, 25 MB zipped), Tauri scaffold (src-tauri/).

**Launch sequence** (docs/RELEASE/BUILD.md): counsel sign-off → beta
per protocol → Firefox/Safari/Edge pass → itch.io draft page
(docs/RELEASE/itch-page.md) → launch at $19.99.
