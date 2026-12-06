// daily.js — the one job: date keys, the seeded daily ladder challenge, and streak bookkeeping.
import { randomValidatedPair } from './ladder-generator.js';
export function todayKey(date = new Date()) {
  const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
export function dailySeed(date = new Date()) {
  const k = todayKey(date);
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
}
export function dailyChallenge(rng, date = new Date()) {
  const r = typeof rng === 'function' ? rng : mulberry(dailySeed(date));
  const len = [3, 4, 5][dayOfYear(date) % 3];
  const pair = randomValidatedPair(r, len, 1, len + 1, len + 4);
  if (!pair) return null;
  const start = pair.start || pair.from || pair[0];
  const goal = pair.goal || pair.to || pair[1];
  const locks = pair.locks || (pair.lock !== undefined ? [pair.lock] : [Math.floor(r() * len)]);
  return { id: 'DAILY', chapter: 'daily', name: `Daily Lock — ${todayKey(date)}`, start, goal, locks, par: pair.par || (pair.path ? pair.path.length - 1 : len + 2), daily: true };
}
export function recordDaily(profile, score, date = new Date()) {
  if (!profile.daily) profile.daily = { lastDate: '', streak: 0, history: {} };
  if (!profile.daily.history) profile.daily.history = {};
  const key = todayKey(date);
  const prev = new Date(date); prev.setDate(prev.getDate() - 1);
  const yKey = todayKey(prev);
  if (profile.daily.lastDate === key) {
    // Already played today: keep streak, refresh best for the day.
    profile.daily.history[key] = Math.max(profile.daily.history[key] || 0, score || 0);
    return profile.daily.streak || 1;
  }
  profile.daily.streak = (profile.daily.lastDate === yKey) ? (profile.daily.streak || 0) + 1 : 1;
  profile.daily.lastDate = key;
  profile.daily.history[key] = Math.max(profile.daily.history[key] || 0, score || 0);
  return profile.daily.streak;
}
