// wordfall-scoring.js — word score with combo multiplier.
import { SCORING } from './config.js';
export function wordScore(len, combo) {
  const base = SCORING.wordfallBase[Math.min(len, SCORING.wordfallBase.length - 1)] || len * 15;
  // Combo bonus is capped at +50 so chaining short words can never out-earn
  // hunting long ones (base for 5 letters is 40, for 3 letters only 10).
  return base + Math.min(Math.max(0, combo - 1), 5) * 10;
}
