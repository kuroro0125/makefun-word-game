// upgrades.js — the one job: the hint-key economy in three pure rules.
export function hintCost(run) { return 1; }
export function earnFromStars(stars) { return Math.max(0, Math.min(3, Math.floor(stars || 0))); }
export function canAfford(profile, run) { return !!profile && (profile.hintTokens || 0) >= hintCost(run); }
export function spendHint(profile, run) {
  if (!canAfford(profile, run)) return false;
  profile.hintTokens -= hintCost(run);
  return true;
}
