// demo-bot.js — the one job: a self-playing ladder demo for the title screen.
import { solveLadder } from './ladder-solver.js';
const PAIRS = [ ['CAT', 'DOG'], ['COLD', 'WARM'], ['FISH', 'BIRD'], ['HAND', 'FOOT'], ['BOOK', 'PAGE'], ['FIRE', 'SNOW'] ];
function locksFor(len, rng) { return [Math.floor(rng() * len)]; }
function seeded(seed) { let a = seed >>> 0 || 7; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }
export function createDemo(seed = 7) {
  const rng = seeded(seed);
  const demo = { rng, seed, timer: 0, step: 0, path: null, start: '', goal: '', locks: [], attempt: '' };
  nextPair(demo);
  return demo;
}
function nextPair(demo) {
  for (let tries = 0; tries < PAIRS.length; tries++) {
    const [s, g] = PAIRS[Math.floor(demo.rng() * PAIRS.length)];
    const locks = locksFor(s.length, demo.rng);
    const sol = solveLadder(s, g, locks);
    if (sol && sol.path && sol.path.length >= 3) {
      demo.start = s; demo.goal = g; demo.locks = locks; demo.path = sol.path; demo.step = 0; demo.timer = 0; demo.attempt = '';
      return;
    }
  }
  // Fallback: a hand-checked 3-letter ladder.
  demo.start = 'CAT'; demo.goal = 'DOG'; demo.locks = []; demo.path = ['CAT', 'COT', 'DOT', 'DOG']; demo.step = 0; demo.timer = 0; demo.attempt = '';
}
export function updateDemo(demo, dt) {
  if (!demo || !demo.path) return;
  demo.timer += dt;
  if (demo.timer >= 0.9) {
    demo.timer = 0;
    demo.step++;
    if (demo.step >= demo.path.length) nextPair(demo);
  }
}
export function demoBoard(demo) {
  const path = demo.path || [demo.start];
  const step = Math.min(demo.step, path.length - 1);
  const current = path[step];
  return { start: demo.start, goal: demo.goal, current, history: path.slice(0, step), locks: demo.locks, attempt: current, selected: -1 };
}
