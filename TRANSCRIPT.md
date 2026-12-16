# Transcript note — Déjà View

Built fresh for the 2026-12-16 edition of the make.fun spot-the-difference
bounty, deliberately unlike the previous day's entry (different name, themes,
art and code): Observatory Hill, Coral Reef and Alpine Station instead of a
harbour/market/garden set.

Approach: pure DOM-free logic in `game/src/logic.js` (guess/hint/tick/pause/
win/lose), three vector scenes in `game/src/scenes.js` where each picture pair
is drawn by one function with the listed differences as the only toggles, a
WebAudio synth in `game/src/audio.js`, and the HUD/input/overlay shell in
`game/src/main.js`. Deterministic `?shot=` states freeze the clock for the
four screenshots, which are real headless-Chromium renders of the game.

Verified by running: `node --check` on all modules, 21 headless assertion
groups over the logic (mark/hint/wrong/pause/timeout/full-win), and two
byte-identical `main.ts` hand-in runs. Details and numbers in TEST_RESULTS.md.
