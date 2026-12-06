// grid-generator.js — seeded Boggle grid with planted words, verified findable.
import { rngFromSeed } from './rng.js';
import { findPath } from './grid-finder.js';
const FILL = 'EEEEAAAIIOOONNRRTTLLSSUUDDGG BCCMFYWKPVXZJQ'.replace(/ /g, '');
export function generateGrid(size, plantWords, seed) {
  const rng = rngFromSeed(seed >>> 0 || 1);
  for (let attempt = 0; attempt < 60; attempt++) {
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => FILL[Math.floor(rng() * FILL.length)]));
    const planted = [];
    for (const w0 of (plantWords || [])) {
      const w = w0.toUpperCase();
      if (w.length > size) continue;
      let placed = false;
      for (let t = 0; t < 80 && !placed; t++) {
        // Random-walk placement: the word bends across neighbouring cells
        // instead of sitting in one straight, giveaway line.
        let r = Math.floor(rng() * size), c = Math.floor(rng() * size);
        const cells = [[r, c]];
        const used = new Set([r + ',' + c]);
        let okWalk = true;
        for (let i = 1; i < w.length; i++) {
          const opts = [];
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= size || nc >= size || used.has(nr + ',' + nc)) continue;
            opts.push([nr, nc]);
          }
          if (!opts.length) { okWalk = false; break; }
          const [nr, nc] = opts[Math.floor(rng() * opts.length)];
          cells.push([nr, nc]); used.add(nr + ',' + nc); r = nr; c = nc;
        }
        if (okWalk) { cells.forEach(([rr, cc], i) => { grid[rr][cc] = w[i]; }); placed = true; }
      }
      if (placed) planted.push(w);
    }
    const rows = grid.map(r => r.join(''));
    const ok = planted.every(w => findPath(rows, w));
    if (ok) return { grid: rows, planted };
  }
  const rows = Array.from({ length: size }, () => Array.from({ length: size }, () => 'E').join(''));
  return { grid: rows, planted: [] };
}
