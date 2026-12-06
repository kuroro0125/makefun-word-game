// wordfall-scoring.js — word score with combo multiplier.
import { SCORING } from './config.js';
export function wordScore(len, combo) {
  const base = SCORING.wordfallBase[Math.min(len, SCORING.wordfallBase.length - 1)] || len * 15;
  // Combo bonus scales with word length (x3 / x6 / x10 per combo step, capped
  // at 5 steps): a max-combo 3-letter word pays 10 + 15 = 25, still less than
  // a fresh 5-letter word's 40 — chaining short words can never out-earn
  // hunting long ones.
  const per = len >= 5 ? 10 : len === 4 ? 6 : 3;
  return base + Math.min(Math.max(0, combo - 1), 5) * per;
}
