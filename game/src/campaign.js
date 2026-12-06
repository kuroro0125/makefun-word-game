// campaign.js — the one job: pure unlock and progress logic over stages and chapters.
import { STAGES } from './ladder-stages.js';
import { CHAPTERS } from './chapters.js';
export function totalStars(profile) {
  if (!profile || !profile.stars) return 0;
  // Only real ladder-stage ids count toward chapter gates.
  return STAGES.reduce((a, s) => a + (Number(profile.stars[s.id]) || 0), 0);
}
export function chapterUnlocked(profile, chapter) {
  if (!chapter) return false;
  const need = chapter.unlockStars || 0;
  return totalStars(profile) >= need;
}
export function stageUnlocked(profile, stage) {
  if (!stage) return false;
  const ch = CHAPTERS.find(c => c.id === stage.chapter);
  if (ch && !chapterUnlocked(profile, ch)) return false;
  const idx = STAGES.findIndex(s => s.id === stage.id);
  if (idx <= 0) return true;
  const prev = STAGES[idx - 1];
  // Previous stage in the same chapter must be cleared (have stars) when it exists.
  if (prev.chapter === stage.chapter) return ((profile && profile.stars && profile.stars[prev.id]) || 0) > 0;
  return true;
}
export function nextStage(profile) {
  for (const s of STAGES) {
    if (!stageUnlocked(profile, s)) continue;
    if (!profile || !profile.stars || !(profile.stars[s.id] > 0)) return s;
  }
  return null;
}
export function starsInChapter(profile, chapterId) {
  return STAGES.filter(s => s.chapter === chapterId).reduce((a, s) => a + (((profile && profile.stars) || {})[s.id] || 0), 0);
}
