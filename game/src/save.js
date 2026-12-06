// save.js — the one job: load and store the WORDLOCK profile in localStorage.
const KEY = 'wordlock-save-v1';
export function defaultProfile() {
  return { stars:{}, totalScore:0, bestByMode:{}, wordsFound:0, longestWord:'', hintTokens:3, daily:{ lastDate:'', streak:0, history:{} } };
}
function merge(raw) {
  const d = defaultProfile();
  if (!raw || typeof raw !== 'object') return d;
  const out = { ...d, ...raw };
  out.stars = (raw.stars && typeof raw.stars === 'object') ? raw.stars : {};
  out.bestByMode = (raw.bestByMode && typeof raw.bestByMode === 'object') ? raw.bestByMode : {};
  out.daily = { ...d.daily, ...((raw.daily && typeof raw.daily === 'object') ? raw.daily : {}) };
  out.daily.history = (out.daily.history && typeof out.daily.history === 'object') ? out.daily.history : {};
  if (typeof out.totalScore !== 'number') out.totalScore = 0;
  if (typeof out.wordsFound !== 'number') out.wordsFound = 0;
  if (typeof out.longestWord !== 'string') out.longestWord = '';
  if (typeof out.hintTokens !== 'number') out.hintTokens = 3;
  return out;
}
export function loadSave() {
  try {
    const raw = globalThis.localStorage ? globalThis.localStorage.getItem(KEY) : null;
    if (!raw) return defaultProfile();
    return merge(JSON.parse(raw));
  } catch { return defaultProfile(); }
}
export function storeSave(profile) {
  const p = merge(profile);
  try { if (globalThis.localStorage) globalThis.localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
  return p;
}
export { KEY };
