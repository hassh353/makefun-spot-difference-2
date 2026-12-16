// The three hand-drawn vector scenes of Déjà View. Each scene is drawn twice —
// variant 0 (left picture) and variant 1 (right picture) — from the same code;
// the only differences are the toggles listed in `diffs`, in panel-local
// coordinates (the panel is 580×500). No images, no fonts, no network: every
// shape below is canvas vector drawing.

export const PANEL_W = 580;
export const PANEL_H = 500;

// --- tiny drawing helpers ---------------------------------------------------
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function ring(c, x, y, r, stroke, w = 3) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = stroke; c.lineWidth = w; c.stroke();
}
function text(c, str, x, y, size, fill, align = 'center', weight = '700') {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(str, x, y);
}
// Deterministic pseudo-random from a seed, so both variants scatter identically.
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ===========================================================================
// Scene 1 — Observatory Hill (8 differences)
// ===========================================================================
const observatory = {
  name: 'Observatory Hill',
  subtitle: 'Scene 1 · Warm-up under the stars',
  timeLimit: 90,
  diffs: [
    { x: 472, y: 80, r: 40, label: 'a fresh crater on the moon' },
    { x: 118, y: 68, r: 42, label: 'the comet' },
    { x: 392, y: 118, r: 44, label: 'the ring around the planet' },
    { x: 208, y: 118, r: 36, label: 'the flag on the dome' },
    { x: 208, y: 228, r: 34, label: 'the lit dome window' },
    { x: 305, y: 302, r: 48, label: 'the telescope colour' },
    { x: 88, y: 352, r: 38, label: 'the owl\u2019s wink' },
    { x: 438, y: 398, r: 36, label: 'the lantern by the path' },
  ],
  draw(c, v) {
    const d = (i) => v === 1; // right picture carries the change for diff i
    const sky = c.createLinearGradient(0, 0, 0, PANEL_H);
    sky.addColorStop(0, '#141b3d'); sky.addColorStop(0.6, '#27356e'); sky.addColorStop(1, '#3d4a8a');
    rect(c, 0, 0, PANEL_W, PANEL_H, sky);
    const rand = rng(1234);
    for (let i = 0; i < 110; i++) {
      const x = rand() * PANEL_W, y = rand() * 330, r = rand() * 1.8 + 0.5;
      circ(c, x, y, r, rand() > 0.85 ? '#ffe9a8' : '#dfe6ff');
    }
    // Milky-way band
    c.save(); c.globalAlpha = 0.12; ell(c, 300, 120, 340, 46, '#bcd0ff', -0.35); c.restore();
    // Moon (diff 0: extra crater on the right)
    circ(c, 472, 80, 42, '#f4ecd2'); circ(c, 458, 66, 7, '#ddd2ae'); circ(c, 488, 96, 5, '#ddd2ae');
    circ(c, 480, 58, 4, '#e6dcbc');
    if (d(0)) { circ(c, 472, 84, 15, '#cbbd8f'); ring(c, 472, 84, 15, '#b3a273', 3); circ(c, 466, 78, 5, '#b3a273'); }
    // Comet (diff 1: only on the left)
    if (!d(1)) {
      const tail = c.createLinearGradient(70, 40, 140, 84);
      tail.addColorStop(0, 'rgba(160,220,255,0)'); tail.addColorStop(1, 'rgba(190,235,255,0.9)');
      poly(c, [[58, 34], [128, 74], [138, 88], [72, 52]], tail);
      circ(c, 132, 82, 9, '#eaf7ff'); circ(c, 132, 82, 16, 'rgba(170,225,255,0.35)');
    }
    // Ringed planet (diff 2: ring only on the left)
    circ(c, 392, 118, 20, '#e8a37c'); ell(c, 392, 112, 20, 6, '#d98d63'); ell(c, 392, 126, 18, 5, '#d98d63');
    if (!d(2)) { c.save(); c.translate(392, 118); c.rotate(-0.28); c.beginPath(); c.ellipse(0, 0, 38, 10, 0, 0, Math.PI * 2); c.strokeStyle = '#f2d49b'; c.lineWidth = 6; c.stroke(); c.restore(); }
    // Distant hills + pines
    poly(c, [[0, 380], [120, 320], [260, 372], [400, 318], [580, 378], [580, 500], [0, 500]], '#1d2a52');
    const pine = (x, y, s, col) => { poly(c, [[x, y - 44 * s], [x - 16 * s, y], [x + 16 * s, y]], col); poly(c, [[x, y - 62 * s], [x - 12 * s, y - 26 * s], [x + 12 * s, y - 26 * s]], col); rect(c, x - 2.5 * s, y, 5 * s, 9 * s, '#3a2a1c'); };
    pine(36, 392, 1.1, '#16264a'); pine(548, 396, 1.25, '#16264a'); pine(508, 386, 0.85, '#1b2f58'); pine(66, 404, 0.8, '#1b2f58');
    // Main hill
    ell(c, 290, 560, 420, 190, '#24365f'); ell(c, 290, 575, 420, 190, '#2a4069');
    // Path
    poly(c, [[262, 500], [292, 408], [322, 408], [368, 500]], '#4a5878');
    ell(c, 300, 452, 16, 5, '#5a6a8c'); ell(c, 322, 478, 20, 6, '#5a6a8c');
    // Observatory building
    rrect(c, 128, 252, 160, 158, 8, '#8d99b8'); rrect(c, 128, 252, 160, 20, 8, '#7987a8');
    rect(c, 128, 330, 160, 6, '#7987a8');
    // Dome
    c.beginPath(); c.arc(208, 254, 82, Math.PI, 0); c.fillStyle = '#c7d2e8'; c.fill();
    c.beginPath(); c.arc(208, 254, 82, Math.PI, 0); c.strokeStyle = '#93a5c4'; c.lineWidth = 3; c.stroke();
    poly(c, [[196, 176], [220, 176], [232, 254], [184, 254]], '#2c3a63'); // slit
    line(c, 208, 172, 208, 128, '#d8e2f2', 4);
    // Flag (diff 3: only on the left)
    if (!d(3)) { poly(c, [[208, 128], [244, 137], [208, 148]], '#b06ee0'); circ(c, 208, 126, 4, '#ffd76a'); }
    else circ(c, 208, 126, 4, '#ffd76a');
    // Dome window (diff 4: lit left, dark right)
    rrect(c, 188, 208, 40, 40, 18, d(4) ? '#33415e' : '#ffd76a');
    ring(c, 208, 228, 20, '#5c6c8e', 4); line(c, 208, 208, 208, 248, '#5c6c8e', 3);
    // Door + side windows
    rrect(c, 190, 348, 38, 62, 16, '#4a3826');
    circ(c, 220, 380, 3.5, '#ffd76a');
    rrect(c, 146, 292, 30, 36, 5, '#ffe9a8'); line(c, 161, 292, 161, 328, '#7987a8', 3);
    rrect(c, 242, 292, 30, 36, 5, '#ffe9a8'); line(c, 257, 292, 257, 328, '#7987a8', 3);
    text(c, 'OBSERVATORY', 208, 282, 13, '#33415e');
    // Telescope on tripod (diff 5: teal left, coral right)
    const tube = d(5) ? '#e0654f' : '#2fa8a0';
    c.save(); c.translate(305, 302); c.rotate(-0.62);
    rrect(c, -14, -78, 28, 104, 12, tube); rrect(c, -17, -86, 34, 16, 6, '#33415e');
    rrect(c, -10, 20, 20, 14, 5, '#33415e'); circ(c, 0, -40, 6, 'rgba(255,255,255,0.35)');
    c.restore();
    line(c, 305, 318, 272, 404, '#5c4630', 7); line(c, 305, 318, 338, 404, '#5c4630', 7); line(c, 305, 318, 305, 408, '#6e5439', 7);
    circ(c, 305, 318, 10, '#33415e');
    // Star chart easel
    poly(c, [[368, 356], [416, 356], [410, 402], [374, 402]], '#e8e2cc');
    circ(c, 384, 370, 3, '#33415e'); circ(c, 398, 382, 2.5, '#33415e'); circ(c, 390, 392, 2, '#33415e');
    line(c, 384, 370, 398, 382, '#8d99b8', 1.5); line(c, 398, 382, 390, 392, '#8d99b8', 1.5);
    line(c, 378, 402, 372, 428, '#5c4630', 5); line(c, 406, 402, 412, 428, '#5c4630', 5);
    // Owl on a branch (diff 6: wink on the right)
    line(c, 30, 392, 140, 380, '#4a3826', 9); pine(30, 420, 1.3, '#1b2f58');
    ell(c, 88, 352, 24, 30, '#9a6b45'); ell(c, 88, 364, 15, 19, '#e8d3ae');
    poly(c, [[68, 330], [76, 314], [84, 330]], '#9a6b45'); poly(c, [[92, 330], [100, 314], [108, 330]], '#9a6b45');
    circ(c, 79, 344, 8, '#fff'); circ(c, 97, 344, 8, '#fff');
    circ(c, 79, 344, 3.6, '#222'); if (!d(6)) circ(c, 97, 344, 3.6, '#222'); else line(c, 91, 344, 103, 344, '#222', 3);
    poly(c, [[84, 354], [92, 354], [88, 360]], '#e8a33d');
    ell(c, 64, 360, 8, 16, '#7d5636', 0.4); ell(c, 112, 360, 8, 16, '#7d5636', -0.4);
    // Lantern by the path (diff 7: lit left, dark right)
    line(c, 438, 442, 438, 404, '#33415e', 6);
    rrect(c, 424, 372, 28, 34, 6, '#33415e');
    rrect(c, 429, 377, 18, 24, 4, d(7) ? '#3d4a68' : '#ffd76a');
    if (!d(7)) { c.save(); c.globalAlpha = 0.25; circ(c, 438, 389, 30, '#ffd76a'); c.restore(); }
    poly(c, [[420, 372], [456, 372], [438, 356]], '#33415e');
    // Grass tufts + fireflies
    const r2 = rng(77);
    for (let i = 0; i < 26; i++) { const x = 20 + r2() * 540, y = 428 + r2() * 62; line(c, x, y, x - 4, y - 10, '#3d5a7a', 2.5); line(c, x, y, x + 4, y - 12, '#3d5a7a', 2.5); }
    for (let i = 0; i < 8; i++) circ(c, 40 + r2() * 500, 400 + r2() * 70, 2.2, '#ffe9a8');
  },
};

// ===========================================================================
// Scene 2 — Coral Reef (10 differences)
// ===========================================================================
const reef = {
  name: 'Coral Reef',
  subtitle: 'Scene 2 · A busier neighbourhood',
  timeLimit: 110,
  diffs: [
    { x: 302, y: 92, r: 40, label: 'the jellyfish spots' },
    { x: 140, y: 152, r: 44, label: 'the clownfish stripes' },
    { x: 404, y: 132, r: 48, label: 'the turtle\u2019s shell spots' },
    { x: 212, y: 256, r: 42, label: 'the angelfish fin' },
    { x: 522, y: 232, r: 40, label: 'the bubble column' },
    { x: 58, y: 306, r: 40, label: 'the tall seaweed' },
    { x: 352, y: 386, r: 44, label: 'the coral branch' },
    { x: 472, y: 404, r: 46, label: 'the treasure chest' },
    { x: 252, y: 428, r: 42, label: 'the anchor' },
    { x: 92, y: 438, r: 38, label: 'the starfish colour' },
  ],
  draw(c, v) {
    const d = (i) => v === 1;
    const sea = c.createLinearGradient(0, 0, 0, PANEL_H);
    sea.addColorStop(0, '#1b7f9e'); sea.addColorStop(0.55, '#146a8c'); sea.addColorStop(1, '#0d4f73');
    rect(c, 0, 0, PANEL_W, PANEL_H, sea);
    // Light rays
    c.save(); c.globalAlpha = 0.10; c.fillStyle = '#cfeeff';
    for (const x of [70, 210, 360, 490]) poly(c, [[x, 0], [x + 44, 0], [x + 110, 500], [x + 30, 500]], '#cfeeff');
    c.restore();
    // Distant rocks + sand
    poly(c, [[0, 420], [90, 372], [190, 416], [320, 380], [470, 420], [580, 392], [580, 500], [0, 500]], '#0a4462');
    ell(c, 290, 545, 430, 105, '#e3cf9e'); ell(c, 120, 520, 200, 70, '#ecd9ab');
    const rand = rng(555);
    for (let i = 0; i < 40; i++) circ(c, rand() * PANEL_W, 452 + rand() * 44, 2 + rand() * 3, '#d3ba82');
    // Small background fish school
    const mini = (x, y, col, flip = 1) => { ell(c, x, y, 13, 6, col); poly(c, [[x - 12 * flip, y], [x - 22 * flip, y - 7], [x - 22 * flip, y + 7]], col); circ(c, x + 7 * flip, y - 1, 1.8, '#123'); };
    mini(70, 80, '#7fd4e8'); mini(104, 98, '#7fd4e8'); mini(52, 112, '#5fb8d4');
    mini(500, 70, '#f2b8c6', -1); mini(532, 92, '#f2b8c6', -1); mini(468, 100, '#e89bb0', -1);
    mini(330, 200, '#9fe0c0'); mini(362, 216, '#9fe0c0');
    // Jellyfish (diff 0: spots only on the left)
    const jelly = (x, y, s, spots) => {
      c.beginPath(); c.arc(x, y, 34 * s, Math.PI, 0); c.fillStyle = 'rgba(244,167,201,0.9)'; c.fill();
      ell(c, x, y, 34 * s, 8 * s, 'rgba(244,167,201,0.9)');
      if (spots) { circ(c, x - 14 * s, y - 16 * s, 5 * s, '#e56ba0'); circ(c, x + 8 * s, y - 24 * s, 6 * s, '#e56ba0'); circ(c, x + 18 * s, y - 8 * s, 4 * s, '#e56ba0'); }
      c.strokeStyle = 'rgba(244,167,201,0.85)'; c.lineWidth = 4 * s; c.lineCap = 'round';
      for (const dx of [-22, -8, 8, 22]) { c.beginPath(); c.moveTo(x + dx * s, y + 4 * s); c.bezierCurveTo(x + (dx - 8) * s, y + 30 * s, x + (dx + 8) * s, y + 44 * s, x + dx * s, y + 68 * s); c.stroke(); }
      circ(c, x - 9 * s, y - 6 * s, 3 * s, '#7a2d52'); circ(c, x + 9 * s, y - 6 * s, 3 * s, '#7a2d52');
    };
    jelly(302, 92, 1, !d(0)); jelly(96, 210, 0.55, true);
    // Clownfish (diff 1: three stripes left, two right)
    const clown = (x, y) => {
      ell(c, x, y, 40, 24, '#f5822a');
      poly(c, [[x - 36, y], [x - 58, y - 20], [x - 58, y + 20]], '#f5822a');
      const stripe = (sx, w) => { c.save(); c.beginPath(); c.ellipse(x, y, 40, 24, 0, 0, Math.PI * 2); c.clip(); rect(c, sx - w / 2, y - 26, w, 52, '#fff'); c.restore(); };
      stripe(x + 22, 13); stripe(x - 4, 15); if (!d(1)) stripe(x - 28, 11);
      ell(c, x + 2, y + 8, 12, 7, '#e06f1c', 0.5);
      circ(c, x + 28, y - 6, 4.5, '#222'); circ(c, x + 29.5, y - 7.5, 1.6, '#fff');
      c.beginPath(); c.arc(x + 34, y + 6, 6, 0.2, 1.6); c.strokeStyle = '#a34d10'; c.lineWidth = 2.5; c.stroke();
    };
    clown(140, 152);
    // Anemone under clownfish
    for (let i = 0; i < 9; i++) { const x = 96 + i * 11; line(c, x, 470, x + (i % 2 ? 6 : -6), 428, '#e56ba0', 6); circ(c, x + (i % 2 ? 6 : -6), 426, 5, '#f4a7c9'); }
    ell(c, 140, 476, 56, 14, '#c94f86');
    // Turtle (diff 2: shell spots only on the left)
    ell(c, 404, 132, 52, 36, '#3f9e6e'); ell(c, 404, 126, 44, 29, '#57b87f');
    if (!d(2)) { circ(c, 384, 116, 10, '#2f7d55'); circ(c, 416, 108, 8, '#2f7d55'); circ(c, 404, 140, 9, '#2f7d55'); circ(c, 428, 132, 6, '#2f7d55'); }
    else { ring(c, 404, 126, 30, '#2f7d55', 3); }
    circ(c, 464, 124, 15, '#7cc79a'); circ(c, 469, 120, 3, '#173'); ell(c, 470, 132, 6, 3, '#57b87f');
    ell(c, 372, 164, 18, 9, '#7cc79a', 0.6); ell(c, 436, 164, 18, 9, '#7cc79a', -0.6);
    ell(c, 360, 108, 15, 8, '#7cc79a', -0.5);
    // Angelfish (diff 3: fin yellow left, blue right)
    ell(c, 212, 256, 34, 30, '#f2e3c9');
    poly(c, [[186, 256], [156, 228], [156, 284]], '#e8cfa3');
    poly(c, [[206, 228], [232, 200], [240, 234]], d(3) ? '#3d7bd6' : '#f5c542');
    poly(c, [[206, 284], [230, 308], [240, 278]], '#e8cfa3');
    c.save(); c.beginPath(); c.ellipse(212, 256, 34, 30, 0, 0, Math.PI * 2); c.clip();
    rect(c, 222, 222, 12, 68, '#33415e'); rect(c, 196, 222, 9, 68, '#33415e'); c.restore();
    circ(c, 232, 248, 4, '#222');
    // Bubble column (diff 4: many left, few right)
    const bubbles = d(4) ? [[522, 268, 7], [516, 226, 9]] : [[522, 282, 6], [514, 252, 8], [524, 222, 10], [515, 192, 7], [523, 166, 9]];
    for (const [x, y, r] of bubbles) { ring(c, x, y, r, 'rgba(220,245,255,0.9)', 2.5); circ(c, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)'); }
    // Seaweed (diff 5: tall left, short right)
    const weed = (x, h, col) => { c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 478); c.bezierCurveTo(x - 16, 478 - h * 0.4, x + 16, 478 - h * 0.7, x - 4, 478 - h); c.stroke(); };
    weed(42, d(5) ? 92 : 186, '#2e9e6b'); weed(66, d(5) ? 70 : 150, '#37b878'); weed(84, 96, '#2e9e6b');
    weed(556, 130, '#2e9e6b'); weed(534, 96, '#37b878');
    // Coral (diff 6: extra branch only on the left)
    const branch = (x, y, len, ang, w, col) => {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      line(c, x, y, x2, y2, col, w);
      if (len > 22) { branch(x2, y2, len * 0.68, ang - 0.5, w * 0.7, col); branch(x2, y2, len * 0.68, ang + 0.45, w * 0.7, col); }
      else circ(c, x2, y2, w * 0.75, '#ffd1e3');
    };
    branch(352, 462, 58, -Math.PI / 2, 13, '#f28bb4');
    if (!d(6)) branch(352, 430, 44, -Math.PI / 2 - 0.85, 10, '#f28bb4');
    branch(150, 470, 40, -Math.PI / 2, 10, '#b388e8');
    // Treasure chest (diff 7: open with gem left, closed right)
    rrect(c, 428, 404, 88, 52, 8, '#7a4a26'); rect(c, 428, 424, 88, 7, '#5e3819');
    rect(c, 464, 404, 16, 52, '#c9a227'); rrect(c, 464, 420, 16, 20, 4, '#e8c84a'); circ(c, 472, 430, 4, '#5e3819');
    if (!d(7)) {
      c.save(); c.translate(428, 404); c.rotate(-0.5); rrect(c, 0, -26, 88, 28, 12, '#8a5a30'); c.restore();
      ell(c, 472, 402, 38, 12, '#f5d76a');
      poly(c, [[472, 372], [486, 390], [472, 404], [458, 390]], '#4fd8c8'); poly(c, [[458, 390], [486, 390], [472, 404]], '#2fb3a3');
      circ(c, 446, 398, 6, '#f5d76a'); circ(c, 498, 398, 6, '#f5d76a');
    } else {
      c.beginPath(); c.arc(472, 406, 44, Math.PI, 0); c.fillStyle = '#8a5a30'; c.fill();
      rect(c, 464, 364, 16, 42, '#c9a227');
    }
    // Anchor (diff 8: only on the left)
    if (!d(8)) {
      line(c, 252, 392, 252, 452, '#5c6c7e', 9); ring(c, 252, 386, 11, '#5c6c7e', 6);
      line(c, 226, 406, 278, 406, '#5c6c7e', 8);
      c.beginPath(); c.arc(252, 420, 34, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = '#5c6c7e'; c.lineWidth = 9; c.stroke();
      poly(c, [[220, 438], [206, 424], [232, 420]], '#5c6c7e'); poly(c, [[284, 438], [298, 424], [272, 420]], '#5c6c7e');
    } else { ell(c, 252, 452, 40, 12, '#d9c48c'); circ(c, 236, 446, 7, '#c9b078'); circ(c, 268, 448, 5, '#c9b078'); }
    // Starfish (diff 9: orange left, pink right) + shells
    const star = (x, y, r, col) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.closePath(); c.fillStyle = col; c.fill();
      circ(c, x, y, 4, 'rgba(255,255,255,0.55)');
    };
    star(92, 438, 30, d(9) ? '#e56ba0' : '#f5822a');
    star(320, 462, 18, '#f5c542');
    ell(c, 180, 466, 16, 11, '#f2d7e0'); ell(c, 196, 472, 12, 8, '#e8b8cc');
    // Seahorse
    c.strokeStyle = '#f5c542'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(452, 268); c.bezierCurveTo(478, 292, 452, 316, 470, 340); c.stroke();
    circ(c, 452, 262, 13, '#f5c542'); poly(c, [[462, 258], [484, 264], [462, 270]], '#f5c542');
    circ(c, 448, 258, 3, '#173'); ell(c, 438, 292, 12, 7, '#e8a33d', -0.6);
  },
};

// ===========================================================================
// Scene 3 — Alpine Station (12 differences)
// ===========================================================================
const alpine = {
  name: 'Alpine Station',
  subtitle: 'Scene 3 · The last train home',
  timeLimit: 130,
  diffs: [
    { x: 290, y: 92, r: 40, label: 'the station clock' },
    { x: 118, y: 92, r: 46, label: 'the station sign' },
    { x: 520, y: 148, r: 36, label: 'the wreath bow' },
    { x: 428, y: 176, r: 40, label: 'the icicles' },
    { x: 196, y: 196, r: 42, label: 'the train\u2019s smoke puffs' },
    { x: 70, y: 214, r: 38, label: 'the platform lamp' },
    { x: 498, y: 292, r: 36, label: 'the snowman\u2019s hat' },
    { x: 150, y: 306, r: 46, label: 'the lit train windows' },
    { x: 498, y: 352, r: 36, label: 'the snowman\u2019s scarf' },
    { x: 88, y: 372, r: 42, label: 'the pine baubles' },
    { x: 332, y: 392, r: 40, label: 'the cat on the bench' },
    { x: 428, y: 442, r: 40, label: 'the suitcase colour' },
  ],
  draw(c, v) {
    const d = (i) => v === 1;
    const sky = c.createLinearGradient(0, 0, 0, PANEL_H);
    sky.addColorStop(0, '#a8c8e8'); sky.addColorStop(0.5, '#cfe2f2'); sky.addColorStop(1, '#eef4fa');
    rect(c, 0, 0, PANEL_W, PANEL_H, sky);
    circ(c, 516, 56, 26, '#fff3c4'); circ(c, 516, 56, 38, 'rgba(255,243,196,0.4)');
    // Mountains
    poly(c, [[0, 300], [110, 130], [220, 300]], '#7e97b5'); poly(c, [[76, 182], [110, 130], [144, 182], [124, 168], [110, 184], [94, 166]], '#fff');
    poly(c, [[150, 310], [300, 110], [450, 310]], '#8fa9c4'); poly(c, [[252, 172], [300, 110], [348, 172], [322, 154], [300, 176], [276, 152]], '#fff');
    poly(c, [[380, 300], [490, 160], [580, 290], [580, 320], [380, 320]], '#7e97b5');
    poly(c, [[458, 202], [490, 160], [522, 202], [502, 188], [490, 204], [476, 186]], '#fff');
    // Snow ground + platform
    rect(c, 0, 330, PANEL_W, 170, '#f4f8fc');
    ell(c, 120, 500, 260, 60, '#e8f0f8'); ell(c, 480, 505, 260, 65, '#e8f0f8');
    rect(c, 0, 402, PANEL_W, 16, '#b9c6d4'); rect(c, 0, 402, PANEL_W, 4, '#93a5b8');
    // Station building (right)
    rrect(c, 372, 196, 196, 212, 6, '#a86a4a'); rect(c, 372, 196, 196, 14, '#8f5638');
    poly(c, [[356, 200], [470, 140], [584, 200]], '#6e4630');
    poly(c, [[356, 200], [470, 140], [584, 200], [560, 200], [470, 152], [380, 200]], '#fff');
    // Icicles (diff 3: long left, short right)
    const icicle = (x, len) => poly(c, [[x - 5, 198], [x + 5, 198], [x, 198 + len]], 'rgba(200,230,250,0.95)');
    const lens = d(3) ? [16, 12, 18, 13] : [38, 28, 44, 30];
    [396, 428, 460, 492].forEach((x, i) => icicle(x, lens[i]));
    // Wreath (diff 2: red bow only on the left)
    ring(c, 520, 148, 24, '#2e7d4f', 13);
    const wr = rng(31);
    for (let i = 0; i < 10; i++) { const a = wr() * Math.PI * 2; circ(c, 520 + Math.cos(a) * 24, 148 + Math.sin(a) * 24, 3.4, '#d64545'); }
    if (!d(2)) { poly(c, [[520, 174], [500, 162], [502, 186]], '#d64545'); poly(c, [[520, 174], [540, 162], [538, 186]], '#d64545'); circ(c, 520, 174, 6, '#b03030'); }
    // Station windows + door
    rrect(c, 396, 244, 44, 56, 6, '#ffe9a8'); line(c, 418, 244, 418, 300, '#8f5638', 4); line(c, 396, 272, 440, 272, '#8f5638', 4);
    rrect(c, 500, 244, 44, 56, 6, '#ffe9a8'); line(c, 522, 244, 522, 300, '#8f5638', 4);
    rrect(c, 448, 318, 46, 90, 8, '#5e3a24'); circ(c, 484, 366, 4, '#e8c84a');
    rrect(c, 458, 330, 26, 30, 5, '#cfe2f2');
    text(c, 'TICKETS', 418, 330, 12, '#fff');
    // Clock tower sign post (diff 0 clock hands, diff 1 sign)
    line(c, 290, 330, 290, 140, '#5e4630', 9);
    circ(c, 290, 92, 40, '#fff'); ring(c, 290, 92, 40, '#33415e', 7);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, 290 + Math.cos(a) * 31, 92 + Math.sin(a) * 31, 290 + Math.cos(a) * 36, 92 + Math.sin(a) * 36, '#33415e', 3); }
    if (!d(0)) { line(c, 290, 92, 290, 66, '#33415e', 6); line(c, 290, 92, 312, 102, '#33415e', 5); }
    else { line(c, 290, 92, 306, 74, '#33415e', 6); line(c, 290, 92, 268, 106, '#33415e', 5); }
    circ(c, 290, 92, 5, '#d64545');
    poly(c, [[262, 52], [290, 30], [318, 52]], '#d64545');
    rrect(c, 52, 66, 132, 52, 8, d(1) ? '#2e7d4f' : '#33415e');
    rrect(c, 52, 66, 132, 52, 8, 'rgba(0,0,0,0)');
    text(c, 'ALPINA', 118, 86, 24, '#fff'); text(c, 'STATION', 118, 106, 13, '#cfe2f2');
    line(c, 76, 118, 76, 160, '#5e4630', 7); line(c, 160, 118, 160, 160, '#5e4630', 7);
    // Train (left) with smoke (diff 4) and windows (diff 7)
    const puffs = d(4) ? [[196, 196, 16]] : [[196, 196, 16], [172, 172, 21], [142, 146, 26]];
    for (const [x, y, r] of puffs) { circ(c, x, y, r, 'rgba(255,255,255,0.92)'); circ(c, x + r * 0.6, y + 4, r * 0.7, 'rgba(240,246,252,0.9)'); }
    rrect(c, 36, 262, 252, 96, 14, '#c94f4f'); rect(c, 36, 322, 252, 14, '#a83a3a');
    rrect(c, 36, 262, 252, 18, 9, '#e06565');
    rect(c, 186, 222, 26, 44, '#33415e'); rrect(c, 180, 212, 38, 14, 5, '#33415e');
    rrect(c, 232, 232, 56, 126, 10, '#b84343'); rrect(c, 244, 246, 32, 36, 6, '#cfe2f2');
    // carriage windows: lit count differs
    for (let i = 0; i < 4; i++) {
      const lit = d(7) ? i < 2 : true;
      rrect(c, 54 + i * 44, 288, 32, 36, 6, lit ? '#ffe9a8' : '#5c6c7e');
      if (lit && i === 1) { circ(c, 54 + i * 44 + 16, 304, 8, '#8a5a3a'); ell(c, 54 + i * 44 + 16, 322, 10, 7, '#3d7bd6'); }
    }
    circ(c, 76, 372, 20, '#33415e'); circ(c, 76, 372, 9, '#93a5b8');
    circ(c, 150, 372, 20, '#33415e'); circ(c, 150, 372, 9, '#93a5b8');
    circ(c, 252, 372, 23, '#33415e'); circ(c, 252, 372, 10, '#93a5b8');
    line(c, 76, 372, 252, 372, '#93a5b8', 5);
    rect(c, 0, 392, 340, 7, '#7e8ea0');
    for (let x = 8; x < 340; x += 30) rect(c, x, 386, 16, 16, '#8a6a4a');
    // Platform lamp (diff 5: lit left, dark right)
    line(c, 70, 402, 70, 238, '#33415e', 7);
    poly(c, [[48, 196], [92, 196], [70, 176]], '#33415e');
    rrect(c, 56, 196, 28, 36, 6, '#33415e');
    rrect(c, 61, 201, 18, 26, 4, d(5) ? '#5c6c7e' : '#ffd76a');
    if (!d(5)) { c.save(); c.globalAlpha = 0.22; circ(c, 70, 214, 44, '#ffd76a'); c.restore(); }
    // Decorated pine (diff 9: baubles only on the left)
    const bigPine = (x, y, s) => {
      poly(c, [[x, y - 150 * s], [x - 52 * s, y - 40 * s], [x + 52 * s, y - 40 * s]], '#2e7d4f');
      poly(c, [[x, y - 118 * s], [x - 62 * s, y], [x + 62 * s, y]], '#35935e');
      poly(c, [[x, y - 150 * s], [x - 20 * s, y - 108 * s], [x + 20 * s, y - 108 * s]], '#fff');
      rect(c, x - 7 * s, y, 14 * s, 18 * s, '#5e4630');
    };
    bigPine(88, 448, 0.95);
    if (!d(9)) {
      const cols = ['#d64545', '#f5c542', '#3d7bd6', '#e56ba0'];
      [[70, 372], [104, 360], [88, 398], [62, 414], [112, 406], [88, 340]].forEach(([x, y], i) => circ(c, x, y, 6.5, cols[i % 4]));
      star5(c, 88, 300, 12, '#f5c542');
    }
    // Bench + cat (diff 10: cat only on the left)
    rect(c, 292, 404, 96, 9, '#8a6a4a'); rect(c, 292, 378, 96, 8, '#8a6a4a');
    line(c, 300, 413, 300, 436, '#5e4630', 7); line(c, 380, 413, 380, 436, '#5e4630', 7);
    line(c, 300, 378, 300, 404, '#5e4630', 6); line(c, 380, 378, 380, 404, '#5e4630', 6);
    if (!d(10)) {
      ell(c, 332, 392, 26, 13, '#e8913d'); circ(c, 356, 384, 12, '#e8913d');
      poly(c, [[348, 376], [350, 364], [357, 374]], '#e8913d'); poly(c, [[358, 374], [364, 364], [366, 377]], '#e8913d');
      line(c, 352, 382, 356, 382, '#7a4a10', 2.5); line(c, 360, 382, 364, 382, '#7a4a10', 2.5);
      c.strokeStyle = '#e8913d'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(308, 396); c.bezierCurveTo(292, 392, 290, 376, 300, 368); c.stroke();
      line(c, 322, 384, 322, 396, '#c9742a', 4); line(c, 336, 383, 336, 397, '#c9742a', 4);
    }
    // Snowman (diff 6 hat, diff 8 scarf colour)
    circ(c, 498, 402, 40, '#fff'); circ(c, 498, 340, 29, '#fff'); circ(c, 498, 296, 21, '#fff');
    ring(c, 498, 402, 40, '#d4e2ee', 2); ring(c, 498, 340, 29, '#d4e2ee', 2);
    circ(c, 491, 292, 3, '#222'); circ(c, 505, 292, 3, '#222');
    poly(c, [[498, 296], [524, 301], [498, 304]], '#f5822a');
    circ(c, 498, 338, 4, '#222'); circ(c, 498, 356, 4, '#222'); circ(c, 498, 392, 4.5, '#222');
    line(c, 472, 336, 438, 312, '#5e4630', 6); line(c, 524, 336, 554, 316, '#5e4630', 6);
    if (!d(6)) { rect(c, 476, 268, 44, 9, '#33415e'); rrect(c, 484, 238, 28, 32, 4, '#33415e'); rect(c, 484, 260, 28, 8, '#d64545'); }
    else { ell(c, 498, 278, 22, 9, '#d64545'); circ(c, 498, 268, 8, '#fff'); }
    const scarf = d(8) ? '#3d7bd6' : '#d64545';
    rrect(c, 476, 312, 44, 13, 6, scarf); rrect(c, 506, 320, 13, 34, 5, scarf);
    line(c, 506, 346, 519, 346, 'rgba(255,255,255,0.6)', 3);
    // Suitcase (diff 11: brown left, teal right) + skis
    rrect(c, 392, 420, 72, 48, 9, d(11) ? '#2fa8a0' : '#8a5a30');
    rect(c, 392, 438, 72, 8, 'rgba(0,0,0,0.18)');
    rrect(c, 416, 406, 24, 16, 7, 'rgba(0,0,0,0)'); ring(c, 428, 414, 11, '#5e4630', 5);
    circ(c, 408, 432, 7, '#f5c542'); rrect(c, 438, 448, 16, 11, 3, '#e56ba0');
    line(c, 540, 468, 512, 372, '#d64545', 7); line(c, 556, 468, 528, 372, '#3d7bd6', 7);
    // Falling snow
    const sr = rng(999);
    for (let i = 0; i < 70; i++) circ(c, sr() * PANEL_W, sr() * PANEL_H, 1.6 + sr() * 2.2, 'rgba(255,255,255,0.85)');
  },
};

function star5(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = col; c.fill();
}

export const SCENES = [observatory, reef, alpine];
