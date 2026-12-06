// records.js — the one job: fold a finished run into the profile and describe the ledger.
import { totalStars } from './campaign.js';
import { earnFromStars } from './upgrades.js';
import { recordDaily } from './daily.js';
import { STAGES } from './ladder-stages.js';

const STAGE_IDS = new Set(STAGES.map(s => s.id));
export function applyResult(profile, result) {
  const events = [];
  if (!profile || !result) return events;
  const mode = result.mode || 'ladder';
  const score = result.score || 0;
  const prevBest = profile.bestByMode[mode] || 0;
  if (score > prevBest) { profile.bestByMode[mode] = score; events.push(`New best in ${mode}: ${score}`); }
  profile.totalScore = (profile.totalScore || 0) + score;
  if (score) events.push(`+${score} total score`);
  const found = result.wordsFound || 0;
  if (found) { profile.wordsFound = (profile.wordsFound || 0) + found; events.push(`${found} word${found === 1 ? '' : 's'} banked`); }
  const lw = result.longestWord || '';
  if (lw && lw.length > (profile.longestWord || '').length) { profile.longestWord = lw; events.push(`Longest word: ${lw.toUpperCase()}`); }
  // Campaign stars belong to ladder stages only — Wordfall board and Rack
  // tier stars must not leak into the ladder chapter gates.
  if (mode === 'ladder' && STAGE_IDS.has(result.stageId) && typeof result.stars === 'number') {
    const before = profile.stars[result.stageId] || 0;
    if (result.stars > before) {
      profile.stars[result.stageId] = result.stars;
      events.push(`${result.stars} star${result.stars === 1 ? '' : 's'} on ${result.stageId}`);
      const earned = earnFromStars(result.stars - before);
      if (earned > 0) { profile.hintTokens = (profile.hintTokens || 0) + earned; events.push(`+${earned} hint key${earned === 1 ? '' : 's'}`); }
    }
  }
  // A failed Daily Lock does not extend the streak.
  if ((result.daily || mode === 'daily') && result.won) { const s = recordDaily(profile, score); events.push(`Daily streak: ${s} day${s === 1 ? '' : 's'}`); }
  return events;
}
export function recordsLines(profile) {
  const p = profile || {};
  const best = p.bestByMode || {};
  const lines = [
    `Total score ......... ${p.totalScore || 0}`,
    `Total stars ......... ${totalStars(p)}`,
    `Words found ......... ${p.wordsFound || 0}`,
    `Longest word ........ ${(p.longestWord || '—').toUpperCase()}`,
    `Hint keys ........... ${p.hintTokens || 0}`,
    `Daily streak ........ ${((p.daily || {}).streak) || 0} day(s)`,
    `Best — Ladder ....... ${best.ladder || 0}`,
    `Best — Wordfall ..... ${best.wordfall || 0}`,
    `Best — Rack Rush .... ${best.rack || 0}`,
  ];
  if (best.daily) lines.push(`Best — Daily ........ ${best.daily}`);
  return lines;
}
