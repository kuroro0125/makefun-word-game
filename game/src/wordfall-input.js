// wordfall-input.js — pointer path tracing + keyboard word entry for Wordfall.
export function cellAt(W, px, py) {
  const { ox, oy, cell, size } = W.geom;
  const c = Math.floor((px - ox) / cell), r = Math.floor((py - oy) / cell);
  if (r < 0 || c < 0 || r >= size || c >= size) return null;
  // require pointer near cell centre-ish (generous)
  return [r, c];
}
export function tracePointer(G, W) {
  const p = G.input.pointer;
  if (!p.down) { return; }
  const cell = cellAt(W, p.x, p.y);
  if (!cell) return;
  const path = W.path;
  const last = path[path.length - 1];
  if (last && last[0] === cell[0] && last[1] === cell[1]) return;
  // backtrack: second-to-last removes last
  if (path.length >= 2 && path[path.length - 2][0] === cell[0] && path[path.length - 2][1] === cell[1]) { path.pop(); return; }
  if (path.some(([r, c]) => r === cell[0] && c === cell[1])) return;
  if (last && (Math.abs(last[0] - cell[0]) > 1 || Math.abs(last[1] - cell[1]) > 1)) return;
  path.push(cell);
}
export function pathWord(W) { return W.path.map(([r, c]) => W.cells[r][c]).join(''); }
