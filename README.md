# Déjà View — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hassh353/makefun-spot-difference-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hassh353/makefun-spot-difference-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty "Make the best spot the difference game".

Two pictures. Almost twins. Not quite. **Déjà View** is a spot-the-difference
game across three hand-drawn canvas scenes of rising difficulty:

1. **Observatory Hill** — 8 differences under the stars (90 seconds)
2. **Coral Reef** — 10 differences in a busier neighbourhood (110 seconds)
3. **Alpine Station** — 12 differences before the last train home (130 seconds)

## How to play

- Click a difference in **either** picture — both get marked with a numbered
  green ring, and the big counter up top always shows how many are still hiding.
- Wrong click: **−5 seconds** and your combo resets. Consecutive finds pay
  combo bonuses (100, 125, 150, …).
- **Hint** (3 per scene, −150 pts) pulses an amber ring around something you
  have not found yet.
- Clearing a scene banks a time bonus and an unused-hint bonus; finishing all
  three earns a grade from S (Eagle Eye) to D.
- Keyboard works too: arrow keys move the reticle, Tab switches picture,
  Enter guesses, `H` hint, `P` pause, `M` mute, `R` restart.

Everything is drawn with canvas vector shapes — no images, no libraries, no
network. Sound is a tiny WebAudio synth. The pure game logic lives in
`game/src/logic.js` (DOM-free, unit-testable), the scenes in
`game/src/scenes.js` (each drawn twice from one code path; the differences are
the only toggles), and the shell/HUD/input in `game/src/main.js`.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` to the output dir and writes
`dossier.json` via the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game in headless Chromium at 1280×720,
using the deterministic `?shot=cover|scene1|scene3|win` states built into
`game/src/main.js`.

## License

MIT — see [LICENSE](LICENSE).
