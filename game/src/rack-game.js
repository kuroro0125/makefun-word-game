// rack-game.js — RACK RUSH screen: 60s anagram sprint with hidden key word.
import { PAL } from './theme.js';
import { text } from './canvas-kit.js';
import { isWord } from './dictionary.js';
import { makeRack, formable } from './rack-generator.js';
import { rackWordScore, rackStars } from './rack-scoring.js';
import { handleRackKeys, handleRackClicks } from './rack-input.js';
import { drawRack } from './rack-render.js';
import { createTimer } from './timer.js';
import { toast } from './feedback.js';
import { spawnPop, spawnFlash } from './particles.js';
import { sfx } from './audio.js';
import { drawTopBar } from './hud.js';
import { rngFromSeed } from './rng.js';
import { SCORING } from './config.js';

function setup(G, params) {
  const tier = (params && params.tier) || { id: 'classic', name: 'Classic Rush', rackSize: 7, seconds: 60, target: 300 };
  const rng = rngFromSeed(((params && params.seed) || G.seed || 1) * 31337 + tier.rackSize);
  const gen = makeRack(rng, tier.rackSize);
  G.rack = {
    tier, rack: gen.rack, keyWord: gen.keyWord, solutions: gen.solutions,
    timer: createTimer(tier.seconds), found: [], typed: '', score: 0,
    hintShown: false, done: false, geom: null, target: tier.target || 300, keyFound: false,
  };
  G.mode = 'rack'; G.session.score = 0;
  G.modeProgress = { cur: 0, max: tier.target || 300, label: `Target ${tier.target || 300}` };
}
function submit(G) {
  const R = G.rack;
  const w = R.typed.toUpperCase(); R.typed = '';
  if (!w || w.length < 3) { toast(G, 'too short — 3+ letters', 'bad'); return; }
  if (R.found.includes(w)) { toast(G, 'already found', 'bad'); sfx('bad'); return; }
  if (!formable(R.rack, w)) { toast(G, 'letters not in your rack', 'bad'); sfx('bad'); return; }
  if (!isWord(w)) { toast(G, `'${w}' — not a word`, 'bad'); sfx('bad'); return; }
  let sc = rackWordScore(w.length);
  if (w === R.keyWord) { sc += SCORING.rackKeyBonus; R.keyFound = true; toast(G, `★ KEY WORD ${w} +${sc}!`, 'good'); sfx('win'); spawnFlash(G, 640, 300, PAL.lock); }
  else { toast(G, `${w} +${sc}`, 'good'); sfx('good'); }
  R.found.push(w); R.score += sc; G.session.score = R.score; G.modeProgress.cur = R.score; G.session.streak = R.found.length;
  spawnPop(G, 640, 250, `+${sc}`, PAL.good);
}
function finish(G) {
  const R = G.rack; if (R.done) return; R.done = true;
  const stars = rackStars(R.score, R.target);
  const won = R.score >= R.target * 0.35;
  const tiles = R.found.slice(0, 8).map(w => w.split('').slice(0, 8).map(() => w === R.keyWord ? 'good' : 'near'));
  const longestWord = R.found.reduce((a, b) => (b.length > a.length ? b : a), '');
  G.finishRun({ mode: 'rack', stageId: R.tier.id, replayParams: { tier: R.tier }, title: R.keyFound ? 'Rack Rush — KEY WORD found!' : 'Rack Rush — time up', score: R.score, stars, won, words: R.found.length, wordsFound: R.found.length, longestWord, lines: [`Found ${R.found.length} word(s) for ${R.score} pts (target ${R.target})`, `Key word was ${R.keyWord}${R.keyFound ? ' — you found it!' : ''}`, R.found.join(', ') || 'No words found'], share: [], tiles });
}
export function enter(G, params) { setup(G, params || {}); }
export function update(G, dt) {
  const R = G.rack; if (!R || R.done) return;
  R.timer.update(dt);
  if (!R.hintShown && R.timer.left <= 30) { R.hintShown = true; toast(G, 'Key-word clue revealed!', 'info'); sfx('lock'); }
  if (R.timer.left <= 5 && R.timer.left + dt > 5) sfx('tick');
  const ca = handleRackClicks(G, R);
  if (ca === 'submit') submit(G);
  if (ca === 'clear') R.typed = '';
  if (handleRackKeys(G, R) === 'submit') submit(G);
  if (G.input.pressed.has('Escape') && !R.typed) G.screen = 'menu';
  if (R.timer.done) finish(G);
}
export function draw(G, c) {
  const R = G.rack; if (!R) return;
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'RACK RUSH');
  text(c, `Make as many words as you can in ${R.tier.seconds}s — find the hidden ${R.rack.length}-letter KEY word for +250!`, 640, 88, { size: 18, color: PAL.ink, align: 'center' });
  drawRack(c, R);
}
export default { enter, update, draw };
