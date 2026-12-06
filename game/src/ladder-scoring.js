// ladder-scoring.js — ladder score and star thresholds.
import { SCORING } from './config.js';
export function scoreForStage(moves, par) {
  const saved = Math.max(0, par + 3 - moves);
  // Longer climbs pay more (par x 20) so a par-7 stage out-scores a par-2 one.
  return Math.max(50, SCORING.ladderBase + par * 20 + saved * SCORING.ladderPerMoveSaved - Math.max(0, moves - par) * 25);
}
export function starsFor(moves, par) {
  if (moves <= par) return 3;
  if (moves <= par + 2) return 2;
  if (moves <= par + 4) return 1;
  return 0; // a win at par+5/par+6 still clears the stage, but earns no star
}
export function moveLimit(par) { return par + SCORING.moveSlack; }
