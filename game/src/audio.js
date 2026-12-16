// Tiny WebAudio synth for Déjà View — every sound is generated, no audio files.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
  found(combo = 1) {
    const base = 660 + Math.min(combo - 1, 8) * 60;
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.16, 0.07);
  },
  wrong() { tone(180, 0.22, 'square', 0.07, 0, 110); },
  hint() { tone(1180, 0.3, 'triangle', 0.14, 0, 1560); },
  click() { tone(520, 0.07, 'triangle', 0.1); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.16, i * 0.11)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.17, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.15, i * 0.16)); },
  tick() { tone(980, 0.05, 'square', 0.045); },
};
