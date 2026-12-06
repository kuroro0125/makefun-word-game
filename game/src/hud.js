// hud.js — the one job: draw the shared top bar and the locked-letter legend.
import { PAL, FONTS } from './theme.js';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function drawTopBar(c, G, modeLabel) {
  const W = 1280;
  c.fillStyle = PAL.bg2; c.fillRect(0, 0, W, 64);
  c.fillStyle = PAL.panelEdge; c.fillRect(0, 63, W, 1);
  c.textBaseline = 'middle';
  c.textAlign = 'left'; c.fillStyle = PAL.accent; c.font = `700 20px ${FONTS.hud}`;
  c.fillText(modeLabel || 'WORDLOCK', 24, 24);
  const sub = (G && G.modeProgress && G.modeProgress.label) || '';
  c.fillStyle = PAL.dim; c.font = `13px ${FONTS.hud}`;
  if (sub) c.fillText(sub, 24, 47);
  // Center: score + streak
  c.textAlign = 'center';
  c.fillStyle = PAL.faint; c.font = `11px ${FONTS.hud}`; c.fillText('SCORE', 560, 14);
  c.fillStyle = PAL.ink; c.font = `700 30px ${FONTS.hud}`;
  c.fillText(String((G && G.session && G.session.score) || 0), 560, 40);
  const streak = (G && G.session && G.session.streak) || 0;
  c.fillStyle = PAL.faint; c.font = `11px ${FONTS.hud}`; c.fillText('STREAK', 700, 14);
  c.fillStyle = streak > 0 ? PAL.accent2 : PAL.dim; c.font = `700 24px ${FONTS.hud}`;
  c.fillText(`× ${streak}`, 700, 40);
  // Right: hint keys + progress
  const tokens = (G && G.save && typeof G.save.hintTokens === 'number') ? G.save.hintTokens : ((G && G.session && G.session.hints) || 0);
  c.textAlign = 'right'; c.fillStyle = PAL.faint; c.font = `11px ${FONTS.hud}`;
  c.fillText('HINT KEYS', 1256, 14);
  for (let i = 0; i < Math.min(6, tokens); i++) drawKey(c, 1252 - i * 22, 34);
  if (tokens === 0) { c.fillStyle = PAL.dim; c.font = `13px ${FONTS.hud}`; c.fillText('none', 1256, 38); }
  const mp = (G && G.modeProgress) || { cur: 0, max: 0, label: '' };
  if (mp.max > 0) {
    const bw = 220, bx = 1036, by = 52;
    c.fillStyle = PAL.tile; rr(c, bx, by, bw, 6, 3); c.fill();
    c.fillStyle = PAL.accent; rr(c, bx, by, bw * Math.min(1, mp.cur / mp.max), 6, 3); c.fill();
    c.fillStyle = PAL.dim; c.font = `11px ${FONTS.hud}`; c.textAlign = 'right';
    c.fillText(`${mp.label || ''} ${mp.cur}/${mp.max}`, 1024, 47 - 14);
  }
  c.textAlign = 'left';
}
export function drawKey(c, cx, cy) {
  c.save(); c.strokeStyle = PAL.lock; c.fillStyle = PAL.lock; c.lineWidth = 2;
  c.beginPath(); c.arc(cx - 4, cy, 4, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(cx - 1, cy + 3); c.lineTo(cx + 8, cy + 3); c.moveTo(cx + 6, cy + 3); c.lineTo(cx + 6, cy + 7); c.moveTo(cx + 9, cy + 3); c.lineTo(cx + 9, cy + 6); c.stroke(); c.restore();
}
export function drawLockGlyph(c, x, y, s = 18) {
  c.save(); c.strokeStyle = PAL.lock; c.fillStyle = PAL.lock; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(x - s * 0.32, y - s * 0.05, s * 0.64, s * 0.55, 3); c.fill();
  c.beginPath(); c.arc(x, y - s * 0.05, s * 0.24, Math.PI, 0); c.stroke();
  c.fillStyle = PAL.bg; c.beginPath(); c.arc(x, y + s * 0.2, s * 0.09, 0, Math.PI * 2); c.fill(); c.restore();
}
export function drawLockLegend(c, x, y) {
  drawLockGlyph(c, x + 10, y, 20);
  c.fillStyle = PAL.lock; c.font = `700 14px ${FONTS.hud}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('LOCKED letters never change', x + 26, y + 2);
}
