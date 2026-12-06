// grid-finder.js — DFS 8-way path finder on a letter grid.
export function findPath(grid, word) {
  const rows = grid.length, cols = grid[0].length;
  const W = word.toUpperCase();
  const used = Array.from({ length: rows }, () => Array(cols).fill(false));
  function dfs(r, c, i, path) {
    if (grid[r][c] !== W[i]) return null;
    if (i === W.length - 1) return [...path, [r, c]];
    used[r][c] = true;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || used[nr][nc]) continue;
      const res = dfs(nr, nc, i + 1, [...path, [r, c]]);
      if (res) { used[r][c] = false; return res; }
    }
    used[r][c] = false; return null;
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const res = dfs(r, c, 0, []);
    if (res) return res;
  }
  return null;
}
