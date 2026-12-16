// Déjà View — a spot-the-difference game in three hand-drawn scenes.
// Two near-identical pictures sit side by side; click a difference in either
// picture and both get marked. Find them all before the clock runs out.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  createGame, startGame, guess, useHint, tick, nextScene, togglePause,
  currentScene, remaining, foundCount, grade, WRONG_TIME_PENALTY,
} from './logic.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 118;
const LEFT_X = 36, RIGHT_X = W - 36 - PANEL_W;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

const game = createGame(SCENES);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let frozen = false; // screenshot mode: clock and animations hold still

const cursor = { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false, keyboard: false };
let buttons = []; // {x,y,w,h,label,action,disabled}
let flashes = []; // wrong-click marks {side,x,y,t}
let pops = []; // found-marker pop animations {index,t}
let particles = [];
let message = '';
let messageT = 0;
let lastWholeSecond = -1;
let shake = 0;

function say(msg) { statusEl.textContent = msg; }
function toast(msg) { message = msg; messageT = 2.6; say(msg); }

// --- deterministic screenshot states ---------------------------------------
function setupShot(name) {
  frozen = true;
  startGame(game);
  if (name === 'scene1') {
    game.found[0] = game.found[5] = true;
    game.totalFound = 2; game.score = 225; game.combo = 2; game.bestCombo = 2;
    game.timeLeft = 64;
    toast('Found: the telescope colour (+125)');
  } else if (name === 'cover') {
    // Mid-hunt on the reef: several marked, several still hiding, hint ring up.
    game.sceneIndex = 1;
    game.found = SCENES[1].diffs.map((_, i) => [1, 2, 7, 9].includes(i));
    game.totalFound = 12; game.score = 1480; game.combo = 4; game.bestCombo = 5;
    game.timeLeft = 73; game.hintsLeft = 2; game.hintsUsed = 1;
    game.hintIndex = 0; game.hintTimer = 3;
    toast('Hint: something is different near the top…');
  } else if (name === 'scene3') {
    game.sceneIndex = 2;
    game.found = SCENES[2].diffs.map((_, i) => [0, 4, 7, 10, 11].includes(i));
    game.totalFound = 23; game.score = 2910; game.combo = 3; game.bestCombo = 6;
    game.timeLeft = 88;
    toast('Found: the cat on the bench (+150)');
  } else if (name === 'win') {
    game.sceneIndex = 2;
    game.found = SCENES[2].diffs.map(() => true);
    game.totalFound = 30; game.score = 4860; game.bestCombo = 9;
    game.mistakes = 2; game.hintsUsed = 1; game.timeLeft = 41;
    game.phase = 'won';
  }
  cursor.visible = false;
}
if (shot) setupShot(shot);

// --- actions -----------------------------------------------------------------
function doGuess(side, x, y) {
  if (game.phase === 'menu') { begin(); return; }
  if (game.phase !== 'playing') return;
  const ev = guess(game, x, y);
  if (ev.type === 'found') {
    pops.push({ index: ev.index, t: 0 });
    spawnParticles(LEFT_X + currentScene(game).diffs[ev.index].x, PANEL_Y + currentScene(game).diffs[ev.index].y);
    spawnParticles(RIGHT_X + currentScene(game).diffs[ev.index].x, PANEL_Y + currentScene(game).diffs[ev.index].y);
    sfx.found(ev.combo);
    toast(`Found: ${ev.label} (+${ev.points})${ev.combo > 1 ? ` · combo ×${ev.combo}` : ''} — ${remaining(game)} to go`);
    if (game.phase === 'sceneClear') { sfx.clear(); }
    if (game.phase === 'won') { sfx.win(); }
  } else if (ev.type === 'wrong') {
    flashes.push({ side, x, y, t: 0 });
    shake = 6;
    sfx.wrong();
    toast(`Not a difference — minus ${WRONG_TIME_PENALTY} seconds!`);
    if (game.phase === 'lost') sfx.lose();
  }
}

function spawnParticles(cx, cy) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    particles.push({ x: cx, y: cy, vx: Math.cos(a) * (60 + (i % 5) * 22), vy: Math.sin(a) * (60 + (i % 5) * 22) - 30, t: 0, hue: 130 + (i % 4) * 28 });
  }
}

function begin() { sfx.unlock(); startGame(game); toast(`${currentScene(game).name} — find ${currentScene(game).diffs.length} differences!`); }
function doHint() {
  const ev = useHint(game);
  if (ev.type === 'hint') { sfx.hint(); toast(`Hint used (−150 pts) — look inside the amber ring. ${game.hintsLeft} left.`); }
  else if (game.phase === 'playing') toast('No hints left in this scene.');
}
function doPause() { if (game.phase === 'playing' || game.phase === 'paused') { togglePause(game); sfx.click(); } }
function doMute() { const m = sfx.toggleMute(); toast(m ? 'Sound off' : 'Sound on'); }
function doNext() { if (game.phase === 'sceneClear') { nextScene(game); sfx.click(); toast(`${currentScene(game).name} — find ${currentScene(game).diffs.length} differences!`); } }

// --- input -------------------------------------------------------------------
function toLocal(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return { x: (clientX - r.left) * (W / r.width), y: (clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('pointermove', (e) => {
  const p = toLocal(e.clientX, e.clientY);
  const side = p.x >= RIGHT_X ? 1 : 0;
  const lx = p.x - (side ? RIGHT_X : LEFT_X), ly = p.y - PANEL_Y;
  if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
    cursor.side = side; cursor.x = lx; cursor.y = ly; cursor.visible = true; cursor.keyboard = false;
  } else cursor.visible = false;
});
canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  const p = toLocal(e.clientX, e.clientY);
  for (const b of buttons) {
    if (!b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  const side = p.x >= RIGHT_X ? 1 : 0;
  const lx = p.x - (side ? RIGHT_X : LEFT_X), ly = p.y - PANEL_Y;
  if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) doGuess(side, lx, ly);
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  sfx.unlock();
  if (k === 'enter' || k === ' ') {
    if (game.phase === 'menu' || game.phase === 'won' || game.phase === 'lost') begin();
    else if (game.phase === 'sceneClear') doNext();
    else if (game.phase === 'paused') doPause();
    else if (cursor.visible) doGuess(cursor.side, cursor.x, cursor.y);
    return;
  }
  if (k === 'h') doHint();
  else if (k === 'p' || k === 'escape') doPause();
  else if (k === 'm') doMute();
  else if (k === 'r') begin();
  else if (k === 'tab') { e.preventDefault(); cursor.side = 1 - cursor.side; cursor.visible = true; cursor.keyboard = true; }
  else if (k.startsWith('arrow')) {
    const step = e.shiftKey ? 42 : 14;
    if (k === 'arrowleft') cursor.x -= step;
    if (k === 'arrowright') cursor.x += step;
    if (k === 'arrowup') cursor.y -= step;
    if (k === 'arrowdown') cursor.y += step;
    cursor.x = Math.max(0, Math.min(PANEL_W, cursor.x));
    cursor.y = Math.max(0, Math.min(PANEL_H, cursor.y));
    cursor.visible = true; cursor.keyboard = true;
  }
});

// --- drawing -------------------------------------------------------------------
function rr(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function txt(str, x, y, size, fill, align = 'center', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function drawPanel(side, now) {
  const ox = side ? RIGHT_X : LEFT_X;
  const scene = currentScene(game);
  ctx.save();
  rr(ox - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16, '#0e1526');
  ctx.beginPath(); ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(ox, PANEL_Y);
  scene.draw(ctx, side);
  // hint ring on both pictures
  if (game.hintIndex >= 0 && game.phase === 'playing') {
    const d = scene.diffs[game.hintIndex];
    const pulse = frozen ? 0.5 : (Math.sin(now * 6) + 1) / 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 14 + pulse * 8, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,183,47,${0.55 + pulse * 0.45})`; ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  }
  // found markers on both pictures
  scene.diffs.forEach((d, i) => {
    if (!game.found[i]) return;
    const pop = pops.find((p) => p.index === i);
    const scale = pop ? 1 + Math.max(0, 0.55 - pop.t * 1.6) : 1;
    const r = Math.max(27, d.r * 0.95) * scale; // generous ring: readable even in a thumbnail
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    // numbered badge
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fillStyle = '#12a150'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(String(i + 1), bx, by + 1, 15, '#fff');
  });
  // wrong-click flashes
  for (const f of flashes) {
    if (f.side !== side) continue;
    const a = Math.max(0, 1 - f.t * 1.8);
    ctx.strokeStyle = `rgba(255,70,70,${a})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x - 18, f.y - 18); ctx.lineTo(f.x + 18, f.y + 18);
    ctx.moveTo(f.x + 18, f.y - 18); ctx.lineTo(f.x - 18, f.y + 18);
    ctx.stroke();
  }
  ctx.restore();
  rr(ox + 10, PANEL_Y + 10, 74, 26, 13, 'rgba(10,17,34,0.55)');
  txt(side ? 'RIGHT' : 'LEFT', ox + 47, PANEL_Y + 24, 15, '#dbe6fb');
}

function drawHUD() {
  const scene = currentScene(game);
  txt('DÉJÀ VIEW', 36, 34, 34, '#ffd76a', 'left', '900');
  txt(`${scene.subtitle}`, 38, 66, 17, '#aebedd', 'left', '600');
  // The counter the whole game is about — big and unmissable.
  rr(430, 12, 420, 76, 16, '#16223f');
  txt(`FOUND ${foundCount(game)} / ${scene.diffs.length}`, 640, 36, 30, '#7dffb0', 'center', '900');
  txt(`${remaining(game)} STILL HIDING`, 640, 68, 21, remaining(game) ? '#ffb72f' : '#7dffb0', 'center', '900');
  // score / combo / timer
  txt(`SCORE ${game.score}`, 1244, 30, 26, '#fff', 'right', '900');
  txt(game.combo > 1 ? `COMBO ×${game.combo}` : `Scene ${game.sceneIndex + 1} of 3`, 1244, 60, 17, game.combo > 1 ? '#ffb72f' : '#aebedd', 'right', '700');
  const frac = Math.max(0, game.timeLeft / scene.timeLimit);
  rr(880, 78, 364, 14, 7, '#16223f');
  rr(880, 78, 364 * frac, 14, 7, game.timeLeft < 15 ? '#ff5252' : '#2ee66b');
  txt(fmtTime(game.timeLeft), 862, 86, 22, game.timeLeft < 15 ? '#ff8080' : '#fff', 'right', '900');
  // progress dots for differences
  scene.diffs.forEach((d, i) => {
    const x = 470 + i * 34;
    ctx.beginPath(); ctx.arc(x, 104, 9, 0, Math.PI * 2);
    ctx.fillStyle = game.found[i] ? '#2ee66b' : '#2a3a5f'; ctx.fill();
    if (game.found[i]) txt('✓', x, 105, 12, '#0e2a18');
  });
}

function drawButton(x, y, w, label, action, opts = {}) {
  const b = { x, y, w, h: 46, label, action, disabled: !!opts.disabled };
  buttons.push(b);
  rr(x, y, w, 46, 12, opts.primary ? '#12a150' : opts.disabled ? '#1a2745' : '#22345c');
  ctx.beginPath(); ctx.roundRect(x, y, w, 46, 12);
  ctx.strokeStyle = opts.primary ? '#2ee66b' : '#3d5484'; ctx.lineWidth = 2; ctx.stroke();
  txt(label, x + w / 2, y + 24, 19, opts.disabled ? '#5c6c8e' : '#fff');
  return b;
}

function drawBottomBar() {
  buttons = buttons.filter((b) => b.overlay);
  const y = 640;
  drawButton(36, y, 210, `💡 Hint (${game.hintsLeft})  [H]`, doHint, { disabled: game.hintsLeft <= 0 || game.phase !== 'playing' });
  drawButton(262, y, 180, game.phase === 'paused' ? '▶ Resume [P]' : '⏸ Pause [P]', doPause);
  drawButton(458, y, 180, sfx.isMuted() ? '🔇 Muted [M]' : '🔊 Sound [M]', doMute);
  drawButton(654, y, 200, '↻ Restart [R]', begin);
  txt('Click either picture · wrong −5s', 1244, y + 14, 16, '#8fa3c8', 'right', '600');
  if (messageT > 0 && message) txt(message, 1244, y + 38, 17, '#ffd76a', 'right', '700');
}

function overlayPanel(title, lines, btnLabel, action) {
  ctx.fillStyle = 'rgba(8,12,26,0.72)'; ctx.fillRect(0, 0, W, H);
  rr(340, 150, 600, 420, 24, '#16223f');
  ctx.beginPath(); ctx.roundRect(340, 150, 600, 420, 24);
  ctx.strokeStyle = '#3d5484'; ctx.lineWidth = 3; ctx.stroke();
  txt(title, 640, 212, 46, '#ffd76a', 'center', '900');
  lines.forEach((ln, i) => txt(ln, 640, 272 + i * 34, ln.startsWith('—') ? 17 : 21, ln.startsWith('—') ? '#8fa3c8' : '#e6edfb', 'center', '600'));
  const b = drawButton(490, 478, 300, btnLabel, action, { primary: true });
  b.overlay = true;
}

function drawCursor() {
  if (!cursor.visible || game.phase !== 'playing') return;
  const ox = cursor.side ? RIGHT_X : LEFT_X;
  const x = ox + cursor.x, y = PANEL_Y + cursor.y;
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,30,60,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 24, y); ctx.moveTo(x + 24, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 24); ctx.moveTo(x, y + 24); ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#ffd76a'; ctx.fill();
}

function draw(now) {
  buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#101a33'); bg.addColorStop(1, '#0a1122');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawHUD();
  drawPanel(0, now);
  drawPanel(1, now);
  // particles
  for (const p of particles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${Math.max(0, 1 - p.t * 1.6)})`; ctx.fill();
  }
  drawCursor();
  ctx.restore();
  drawBottomBar();

  if (game.phase === 'menu') {
    overlayPanel('DÉJÀ VIEW', [
      'Two pictures. Almost twins. Not quite.',
      'Click every difference — in either picture —',
      'before the clock runs out.',
      '— 3 scenes: Observatory Hill (8) · Coral Reef (10) · Alpine Station (12)',
      '— Wrong click: −5 seconds. Hint: −150 pts. Combos pay extra.',
      '— Mouse, or arrow keys + Enter. Tab switches picture.',
    ], '▶  Start hunting', begin);
  } else if (game.phase === 'paused') {
    overlayPanel('PAUSED', [`${currentScene(game).name} — ${remaining(game)} still hiding.`,
      `Score ${game.score} · ${fmtTime(game.timeLeft)} left`], '▶  Resume', doPause);
  } else if (game.phase === 'sceneClear') {
    const s = game.sceneScores[game.sceneIndex];
    overlayPanel('SCENE CLEAR! 🎉', [
      `Every difference in ${currentScene(game).name} found.`,
      `Time bonus +${s.timeBonus} · unused hints +${s.hintBonus}`,
      `Score so far: ${game.score}`,
      `— Next: ${SCENES[game.sceneIndex + 1].name} — ${SCENES[game.sceneIndex + 1].diffs.length} differences`,
    ], 'Next scene ▶', doNext);
  } else if (game.phase === 'won') {
    overlayPanel('YOU WIN! 🏆', [
      `All 30 differences found across three scenes.`,
      `Final score: ${game.score} · best combo ×${game.bestCombo}`,
      `Mistakes: ${game.mistakes} · hints used: ${game.hintsUsed}`,
      `Grade: ${grade(game)}`,
    ], '↻  Play again', begin);
  } else if (game.phase === 'lost') {
    overlayPanel('TIME UP! ⏰', [
      `${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} stayed hidden in ${currentScene(game).name}.`,
      `Found ${game.totalFound} of 30 · score ${game.score}`,
      `Grade: ${grade(game)}`,
      '— Tip: scan row by row, and spend hints late, not early.',
    ], '↻  Try again', begin);
  }
}

// --- main loop -------------------------------------------------------------------
let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!frozen) {
    const before = game.phase;
    tick(game, dt);
    if (before === 'playing' && game.phase === 'lost') { sfx.lose(); toast('Time up!'); }
    const whole = Math.ceil(game.timeLeft);
    if (game.phase === 'playing' && whole <= 10 && whole !== lastWholeSecond) { lastWholeSecond = whole; sfx.tick(); }
    if (messageT > 0) messageT -= dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 26);
    flashes = flashes.filter((f) => (f.t += dt) < 0.6);
    pops = pops.filter((p) => (p.t += dt) < 0.45);
    particles = particles.filter((p) => {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
      return p.t < 0.65;
    });
  }
  draw(nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for headless tests / screenshots.
window.__dejaView = { game, doGuess, doHint, begin, doNext, SCENES };
say('Déjà View loaded. Press Enter or click Start hunting.');
