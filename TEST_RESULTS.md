# Test results — Déjà View

All numbers below are from runs actually executed on 2026-12-16 in this workspace.

## Syntax

`node --check` passed for all four game modules:
`game/src/audio.js`, `game/src/logic.js`, `game/src/main.js`, `game/src/scenes.js`.

## Headless gameplay logic (Node, importing `logic.js` + `scenes.js`)

21 assertion groups, all passed:

- 3 scenes with 8 / 10 / 12 differences (30 total); every difference lies
  inside the 580×500 panel; no two difference centres in a scene overlap
  within the smaller radius (no ambiguous clicks).
- Menu → start: scene 1 playing with 8 remaining.
- Marking: clicking a difference centre = found, +100 pts, remaining 8 → 7.
- Re-clicking an already-found difference = wrong click: −5 s, combo reset.
- Combo: second consecutive find pays 125 pts, combo ×2.
- Hint: costs 150 pts, decrements 3 → 2, points at an unfound difference;
  hints 2 and 3 work, a 4th is ignored.
- Pause freezes the clock (tick of 10 s changes nothing) and ignores guesses.
- Scene 1 clear awards a positive time bonus; scene 2 starts with 10
  remaining and hints refilled to 3.
- Timeout: ticking past 0 sets phase `lost`; a wrong-click −5 s penalty at
  3 s remaining also times out.
- Full playthrough (all 30 centres clicked in order) ends in phase `won`,
  totalFound 30, score **10225**, grade **S — Eagle Eye**.

## Hand-in (`main.ts`)

Two runs with `MAKEFUN_OUTPUT_DIR` set to two fresh directories produced
**byte-identical** trees (`diff -r` clean). `dossier.json` is 932,878 bytes,
sha256 `b6bb58d72007c52283951aefce9fca2ebdc5674cecac8360c5c4b4ac55224eb8`
in both runs. Output tree: `game/index.html`, `game/src/{audio,logic,main,scenes}.js`,
`screenshots/1-cover.jpg … 4-win.jpg`, `dossier.json`.

## Screenshots

Real renders of the running game in headless Chromium (Playwright build),
1280×720, served by `node serve.ts`, using the deterministic `?shot=` states,
converted PNG → JPEG (ffmpeg `-q:v 3`). Each was visually inspected; the
cover shows mid-hunt gameplay on the reef (4 found marked on both pictures,
6 still hiding, hint ring active, counter visible) — not a menu.

| File | State | Size |
| --- | --- | --- |
| `screenshots/1-cover.jpg` | `?shot=cover` — Coral Reef mid-hunt | 205,747 bytes |
| `screenshots/2-observatory.jpg` | `?shot=scene1` — Observatory Hill, 2/8 found | 141,588 bytes |
| `screenshots/3-alpine.jpg` | `?shot=scene3` — Alpine Station, 5/12 found | 201,246 bytes |
| `screenshots/4-win.jpg` | `?shot=win` — win screen over completed scene 3 | 109,776 bytes |

All four are JPEG, 1280×720, each under the 256 KiB (262,144-byte) cap.

## Not tested

- Real-browser audio output (WebAudio synth code is exercised only by
  construction; headless run had no audible check).
- Touch input beyond the shared pointer handler.
