// ladder-solver.js — BFS shortest path for the locked-letter ladder.
import { wordsOfLength } from './dictionary.js';
export function ladderNeighbors(word, locksArray) {
  const locks = new Set(locksArray || []);
  const out = [];
  for (const w of wordsOfLength(word.length)) {
    if (w === word) continue;
    let diff = 0, ok = true;
    for (let i = 0; i < word.length; i++) {
      if (w[i] !== word[i]) {
        if (locks.has(i)) { ok = false; break; }
        diff++; if (diff > 1) { ok = false; break; }
      }
    }
    if (ok && diff === 1) out.push(w);
  }
  return out;
}
export function solveLadder(start, goal, locksArray) {
  start = start.toUpperCase(); goal = goal.toUpperCase();
  if (start.length !== goal.length) return null;
  const locks = new Set(locksArray || []);
  for (let i = 0; i < start.length; i++) if (locks.has(i) && start[i] !== goal[i]) return null;
  if (start === goal) return { path: [start], distinctShortest: 1, avgBranch: 0 };
  const prev = new Map([[start, null]]);
  const ways = new Map([[start, 1]]);
  const depth = new Map([[start, 0]]);
  let frontier = [start];
  let branchSum = 0, branchN = 0;
  while (frontier.length) {
    const next = [];
    for (const cur of frontier) {
      const ns = ladderNeighbors(cur, locksArray);
      branchSum += ns.length; branchN++;
      for (const n of ns) {
        if (!prev.has(n)) { prev.set(n, cur); depth.set(n, depth.get(cur) + 1); ways.set(n, ways.get(cur)); next.push(n); }
        else if (depth.get(n) === depth.get(cur) + 1) ways.set(n, ways.get(n) + ways.get(cur));
      }
    }
    if (prev.has(goal)) break;
    frontier = next;
  }
  if (!prev.has(goal)) return null;
  const path = []; let cur = goal;
  while (cur) { path.unshift(cur); cur = prev.get(cur); }
  return { path, distinctShortest: ways.get(goal) || 1, avgBranch: branchN ? branchSum / branchN : 0 };
}
