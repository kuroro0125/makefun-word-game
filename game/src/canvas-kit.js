// canvas-kit.js — small canvas drawing helpers (tiles, panels, text).
import { PAL, FONTS } from './theme.js';
export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function panel(c, x, y, w, h) {
  c.fillStyle = PAL.panel; roundRect(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = PAL.panelEdge; c.lineWidth = 2; c.stroke();
}
export function text(c, str, x, y, opts = {}) {
  const size = opts.size || 20;
  c.font = `${opts.weight || ''} ${size}px ${opts.font || FONTS.hud}`;
  c.fillStyle = opts.color || PAL.ink;
  c.textAlign = opts.align || 'left'; c.textBaseline = opts.baseline || 'alphabetic';
  c.fillText(String(str), x, y);
}
export function drawTile(c, x, y, size, letter, opts = {}) {
  const state = opts.state || 'normal';
  let bg = PAL.tile, edge = PAL.tileEdge, fg = PAL.ink;
  if (state === 'sel') { bg = PAL.tileSel; fg = '#241b3d'; edge = PAL.accent; }
  if (state === 'good') { bg = PAL.good; fg = '#12240f'; }
  if (state === 'bad') { bg = PAL.bad; fg = '#fff'; }
  if (state === 'goal') { bg = '#3a2f5e'; edge = PAL.good; }
  if (opts.locked) edge = PAL.lock;
  c.fillStyle = bg; roundRect(c, x, y, size, size, 8); c.fill();
  c.strokeStyle = edge; c.lineWidth = opts.locked ? 4 : 2; c.stroke();
  c.font = `${size * 0.52}px ${FONTS.letter}`; c.fillStyle = fg;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(letter || '', x + size / 2, y + size / 2 + 2);
  if (opts.locked) {
    c.font = `${Math.max(11, size * 0.24)}px ${FONTS.hud}`; c.fillStyle = PAL.lock;
    c.fillText('🔒', x + size - 10, y + 11);
  }
}
