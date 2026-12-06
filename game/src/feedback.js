// feedback.js — toast messages (good/bad/info).
import { PAL, FONTS } from './theme.js';
import { roundRect } from './canvas-kit.js';
export function toast(G, msg, kind = 'info') {
  if (!G.toasts) G.toasts = [];
  G.toasts.push({ msg, kind, life: 2.2, max: 2.2 });
  if (G.toasts.length > 3) G.toasts.shift();
  const el = (typeof document !== 'undefined') && document.getElementById('status');
  if (el) el.textContent = msg;
}
export function updateToasts(G, dt) {
  if (!G.toasts) return;
  for (const t of G.toasts) t.life -= dt;
  G.toasts = G.toasts.filter(t => t.life > 0);
}
export function drawToasts(G, c) {
  if (!G.toasts) return;
  let y = 706; // bottom band: never covers the board, goal row or timer
  for (const t of G.toasts) {
    const col = t.kind === 'good' ? PAL.good : t.kind === 'bad' ? PAL.bad : PAL.accent;
    c.globalAlpha = Math.min(1, t.life);
    c.font = `600 19px ${FONTS.hud}`;
    const w = c.measureText(t.msg).width + 36;
    const x = 640 - w / 2;
    c.fillStyle = PAL.panel; roundRect(c, x, y, w, 38, 10); c.fill();
    c.strokeStyle = col; c.lineWidth = 2; c.stroke();
    c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(t.msg, 640, y + 20);
    c.globalAlpha = 1; y += 46;
  }
}
