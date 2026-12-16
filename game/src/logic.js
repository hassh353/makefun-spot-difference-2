// Pure game logic for Déjà View — no DOM, so it can be unit-tested headlessly in Node.
// A scene is { name, timeLimit, diffs: [{x, y, r, label}] } in panel-local coordinates.
// The two panels share the same local coordinate space, so a guess on either picture
// is tested against the same difference list.

export const WRONG_TIME_PENALTY = 5; // seconds removed for a wrong click
export const HINTS_PER_SCENE = 3;
export const HINT_SCORE_COST = 150;

export function createGame(scenes) {
  return {
    scenes,
    sceneIndex: 0,
    phase: 'menu', // menu | playing | paused | sceneClear | won | lost
    score: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsUsed: 0,
    totalFound: 0,
    // per-scene state, reset by startScene
    found: [],
    timeLeft: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintIndex: -1,
    hintTimer: 0,
    lastEvent: null, // {type:'found'|'wrong'|'hint'|'clear'|'timeout', ...} for UI/audio
    sceneScores: [],
  };
}

export function currentScene(game) {
  return game.scenes[game.sceneIndex];
}

export function remaining(game) {
  return currentScene(game).diffs.length - game.found.filter(Boolean).length;
}

export function foundCount(game) {
  return game.found.filter(Boolean).length;
}

export function startScene(game, index) {
  game.sceneIndex = index;
  const scene = currentScene(game);
  game.found = scene.diffs.map(() => false);
  game.timeLeft = scene.timeLimit;
  game.hintsLeft = HINTS_PER_SCENE;
  game.hintIndex = -1;
  game.hintTimer = 0;
  game.combo = 0;
  game.phase = 'playing';
  game.lastEvent = { type: 'start', scene: index };
  return game;
}

export function startGame(game) {
  game.score = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsUsed = 0;
  game.totalFound = 0;
  game.sceneScores = [];
  return startScene(game, 0);
}

// A guess in panel-local coordinates. Returns the event describing what happened.
export function guess(game, x, y) {
  if (game.phase !== 'playing') return { type: 'ignored' };
  const scene = currentScene(game);
  let best = -1;
  let bestDist = Infinity;
  scene.diffs.forEach((d, i) => {
    if (game.found[i]) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    game.found[best] = true;
    game.totalFound += 1;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = 100 + (game.combo - 1) * 25;
    game.score += points;
    if (game.hintIndex === best) { game.hintIndex = -1; game.hintTimer = 0; }
    const ev = { type: 'found', index: best, points, combo: game.combo, label: scene.diffs[best].label };
    game.lastEvent = ev;
    if (remaining(game) === 0) clearScene(game);
    return ev;
  }
  // Wrong click: lose time, lose the combo.
  game.combo = 0;
  game.mistakes += 1;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_TIME_PENALTY);
  const ev = { type: 'wrong', x, y, penalty: WRONG_TIME_PENALTY };
  game.lastEvent = ev;
  if (game.timeLeft <= 0) timeout(game);
  return ev;
}

export function useHint(game) {
  if (game.phase !== 'playing' || game.hintsLeft <= 0) return { type: 'ignored' };
  const open = currentScene(game).diffs.map((d, i) => i).filter((i) => !game.found[i]);
  if (open.length === 0) return { type: 'ignored' };
  // Hint the difference nearest the panel centre-last-found area: simply the first open one
  // in a deterministic rotation so repeated hints walk through the scene.
  const pick = open[game.hintsUsed % open.length];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_SCORE_COST);
  game.combo = 0;
  game.hintIndex = pick;
  game.hintTimer = 3; // seconds the ring pulses
  const ev = { type: 'hint', index: pick };
  game.lastEvent = ev;
  return ev;
}

function clearScene(game) {
  const timeBonus = Math.round(game.timeLeft) * 10;
  const hintBonus = game.hintsLeft * 50;
  game.score += timeBonus + hintBonus;
  game.sceneScores[game.sceneIndex] = { timeBonus, hintBonus, timeLeft: game.timeLeft };
  game.phase = game.sceneIndex >= game.scenes.length - 1 ? 'won' : 'sceneClear';
  game.lastEvent = { type: game.phase === 'won' ? 'won' : 'clear', timeBonus, hintBonus };
}

function timeout(game) {
  game.phase = 'lost';
  game.lastEvent = { type: 'timeout', remaining: remaining(game) };
}

// Advance the clock by dt seconds. Returns an event if the phase changed.
export function tick(game, dt) {
  if (game.hintTimer > 0) {
    game.hintTimer = Math.max(0, game.hintTimer - dt);
    if (game.hintTimer === 0) game.hintIndex = -1;
  }
  if (game.phase !== 'playing') return null;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    timeout(game);
    return game.lastEvent;
  }
  return null;
}

export function nextScene(game) {
  if (game.phase !== 'sceneClear') return { type: 'ignored' };
  return startScene(game, game.sceneIndex + 1).lastEvent;
}

export function togglePause(game) {
  if (game.phase === 'playing') game.phase = 'paused';
  else if (game.phase === 'paused') game.phase = 'playing';
  return game.phase;
}

export function grade(game) {
  const total = game.scenes.reduce((n, s) => n + s.diffs.length, 0);
  if (game.phase === 'won' && game.mistakes === 0 && game.hintsUsed === 0) return 'S — Eagle Eye';
  if (game.phase === 'won') return 'A — Sharp Spotter';
  if (game.totalFound >= total * 0.7) return 'B — Keen Observer';
  if (game.totalFound >= total * 0.4) return 'C — Casual Glancer';
  return 'D — Blinked Too Much';
}
