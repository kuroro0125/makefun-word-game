// dictionary.js — Lookup helpers over the curated WORDLOCK word lists.
// Curation rule: common English words only, written from knowledge — a person
// should recognise nearly every entry; no obscure Scrabble-only words.
// The 7/8-letter lists exist so RACK RUSH racks can be built from a real
// full-length KEY word (a rack is a shuffle of its letters).
import { WORDS3 } from "./words-3.js";
import { WORDS4 } from "./words-4.js";
import { WORDS5 } from "./words-5.js";
import { WORDS6 } from "./words-6.js";
import { WORDS7 } from "./words-7.js";
import { WORDS8 } from "./words-8.js";

const SETS = {
  3: new Set(WORDS3),
  4: new Set(WORDS4),
  5: new Set(WORDS5),
  6: new Set(WORDS6),
  7: new Set(WORDS7),
  8: new Set(WORDS8),
};

const LISTS = { 3: WORDS3, 4: WORDS4, 5: WORDS5, 6: WORDS6, 7: WORDS7, 8: WORDS8 };

export const WORD_COUNT = WORDS3.length + WORDS4.length + WORDS5.length
  + WORDS6.length + WORDS7.length + WORDS8.length;

export function isWord(w) {
  if (typeof w !== "string") return false;
  const word = w.toUpperCase();
  const set = SETS[word.length];
  return set ? set.has(word) : false;
}

export function wordsOfLength(n) {
  return LISTS[n] || [];
}
