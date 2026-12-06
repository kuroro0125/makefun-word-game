// particles.js — pop/flash particle effects.
import { PAL } from './theme.js';
export function spawnPop(G, x, y, txt, color) {
  if (!G.particles) G.particles = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    G.particles.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, life: 0.7, max: 0.7, text: i === 0 ? txt : '', color: color || PAL.accent, size: 5 });
  }
}
export function spawnFlash(G, x, y, color) {
  if (!G.particles) G.particles = [];
  G.particles.push({ x, y, vx: 0, vy: 0, life: 0.3, max: 0.3, text: '', color: color || PAL.accent, size: 34, flash: true });
}
export function updateParticles(G, dt) {
  if (!G.particles) return;
  for (const p of G.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }
  G.particles = G.particles.filter(p => p.life > 0);
}
export function drawParticles(G, c) {
  if (!G.particles) return;
  for (const p of G.particles) {
    const a = Math.max(0, p.life / p.max);
    c.globalAlpha = a; c.fillStyle = p.color;
    if (p.flash) { c.beginPath(); c.arc(p.x, p.y, p.size * (1.4 - a * 0.4), 0, Math.PI * 2); c.fill(); }
    else { c.beginPath(); c.arc(p.x, p.y, p.size * a + 1, 0, Math.PI * 2); c.fill(); }
    if (p.text) { c.font = 'bold 22px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(p.text, p.x, p.y - 18); }
  }
  c.globalAlpha = 1;
}
