// audio.js — the one job: tiny WebAudio blips for game feedback, no assets, no loops.
import { SEQUENCES } from './sfx.js';
let ctx = null, master = null;
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.15; master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}
function blip(freq, dur, type = 'sine', when = 0, vol = 1) {
  const ac = ensure(); if (!ac || !master) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.9 * vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
const SINGLE = {
  pop:   [660, 0.07, 'triangle', 1],
  bad:   [160, 0.16, 'sawtooth', 0.7],
  click: [880, 0.04, 'square', 0.5],
  fall:  [520, 0.14, 'sine', 0.8],
  tick:  [1200, 0.03, 'square', 0.4],
};
export function sfx(name) {
  if (SEQUENCES[name]) { let at = 0; for (const n of SEQUENCES[name]) { blip(n.f, n.d, 'sine', at); at += n.d * 0.9; } return; }
  const s = SINGLE[name]; if (!s) return;
  if (name === 'fall') { // a short downward glide reads as falling
    const ac = ensure(); if (!ac || !master) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.16);
    g.gain.setValueAtTime(0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.2); return;
  }
  blip(s[0], s[1], s[2], 0, s[3]);
}
