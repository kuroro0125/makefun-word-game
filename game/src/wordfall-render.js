// wordfall-render.js — Wordfall grid, path highlight, found list, combo meter.
import { PAL } from './theme.js';
import { drawTile, text, panel } from './canvas-kit.js';
export function drawWordfall(c, W) {
  const size = W.size, cell = size >= 6 ? 76 : 88;
  const ox = 70, oy = 170;
  W.geom = { ox, oy, cell, size };
  const inPath = new Set(W.path.map(([r, cc]) => r + ',' + cc));
  for (let r = 0; r < size; r++) for (let cc = 0; cc < size; cc++) {
    drawTile(c, ox + cc * (cell + 6), oy + r * (cell + 6), cell, W.cells[r][cc], { state: inPath.has(r + ',' + cc) ? 'sel' : 'normal' });
  }
  // current traced word
  const w = W.path.map(([r, cc]) => W.cells[r][cc]).join('') || W.typed || '';
  text(c, w ? `▶ ${w}` : 'Drag across letters — or type a word + Enter', ox, oy + size * (cell + 6) + 36, { size: 24, color: PAL.accent });
  text(c, 'Release mouse / press Enter to bank the word. Esc clears.', ox, oy + size * (cell + 6) + 66, { size: 15, color: PAL.dim });
  // side panel
  const sx = ox + size * (cell + 6) + 40;
  panel(c, sx, 170, 1280 - sx - 40, 470);
  text(c, `Found (${W.found.length})`, sx + 20, 205, { size: 20, color: PAL.accent });
  text(c, `Combo ×${Math.max(1, W.combo)}`, sx + 20, 235, { size: 16, color: PAL.good });
  W.found.slice(-11).forEach((f, i) => text(c, `${f.word}  +${f.score}`, sx + 20, 268 + i * 26, { size: 17, color: PAL.ink }));
  // target remainder fills the foot of the panel with live information
  // (the progress BAR itself lives in the shared top bar — no duplicate).
  text(c, `TARGET ${W.target} — ${W.score} banked, ${Math.max(0, W.target - W.score)} to go`, sx + 20, 592, { size: 15, color: PAL.dim });
}
export function geomFor(size) { const cell = size >= 6 ? 76 : 88; return { ox: 70, oy: 170, cell: cell + 6, size }; }
