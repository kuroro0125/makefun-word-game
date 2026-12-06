// rack-generator.js — rack + hidden key word + all formable solutions.
import { wordsOfLength } from './dictionary.js';
import { pick, shuffle } from './rng.js';
// Need full dictionary scan: use wordsOfLength for lengths 3..size and test formability.
import { isWord } from './dictionary.js';
function formable(rackLetters, w) {
  const counts = {};
  for (const ch of rackLetters) counts[ch] = (counts[ch] || 0) + 1;
  for (const ch of w) { if (!counts[ch]) return false; counts[ch]--; }
  return true;
}
export function allFormable(rack, maxLen) {
  const out = [];
  for (let n = 3; n <= maxLen; n++) for (const w of wordsOfLength(n)) if (formable(rack, w)) out.push(w);
  return out;
}
export function makeRack(rng, size) {
  const keys = wordsOfLength(size);
  for (let attempt = 0; attempt < 200; attempt++) {
    if (!keys.length) break;
    const keyWord = pick(rng, keys);
    const rack = shuffle(rng, keyWord.split('')).join('');
    const solutions = allFormable(rack, size);
    if (solutions.length >= 12 && solutions.includes(keyWord)) return { rack, keyWord, solutions };
  }
  // fallback: return whatever the last key gives (still playable)
  const keyWord = keys.length ? pick(rng, keys) : 'ABCDEFG'.slice(0, size);
  const rack = shuffle(rng, keyWord.split('')).join('');
  return { rack, keyWord, solutions: allFormable(rack, size) };
}
export { formable, isWord };
