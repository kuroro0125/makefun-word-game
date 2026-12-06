// rack-scoring.js — rack word scoring.
import { SCORING } from './config.js';
export function rackWordScore(len) { return SCORING.rackBase[Math.min(len, SCORING.rackBase.length - 1)] || len * 15; }
export function rackStars(score, target) { return score >= target ? 3 : score >= target * 0.65 ? 2 : score >= target * 0.35 ? 1 : 0; }
