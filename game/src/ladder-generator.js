// ladder-generator.js — random validated ladder pairs for endless/daily.
import { wordsOfLength } from './dictionary.js';
import { solveLadder } from './ladder-solver.js';
import { pick, shuffle } from './rng.js';
export function randomValidatedPair(rng, len, locksCount, minPar, maxPar) {
  const words = wordsOfLength(len);
  if (!words.length) return null;
  for (let attempt = 0; attempt < 300; attempt++) {
    const start = pick(rng, words);
    // choose locks where we keep letters fixed
    const idx = shuffle(rng, words[0].split('').map((_, i) => i)).slice(0, locksCount).sort((a, b) => a - b);
    const goal = pick(rng, words);
    if (goal === start) continue;
    let lockOk = true;
    for (const i of idx) if (goal[i] !== start[i]) { lockOk = false; break; }
    if (!lockOk) continue;
    const sol = solveLadder(start, goal, idx);
    if (!sol) continue;
    const par = sol.path.length - 1;
    if (par < minPar || par > maxPar) continue;
    return { start, goal, locks: idx, par, path: sol.path };
  }
  return null;
}
