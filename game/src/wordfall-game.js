// wordfall-game.js — WORDFALL screen: trace words, bank letters, tiles fall.
import { PAL } from './theme.js';
import { text } from './canvas-kit.js';
import { isWord } from './dictionary.js';
import { generateGrid } from './grid-generator.js';
import { findPath } from './grid-finder.js';
import { wordScore } from './wordfall-scoring.js';
import { tracePointer, pathWord } from './wordfall-input.js';
import { drawWordfall } from './wordfall-render.js';
import { createTimer } from './timer.js';
import { wordsOfLength } from './dictionary.js';
import { toast } from './feedback.js';
import { spawnPop, spawnFlash } from './particles.js';
import { sfx } from './audio.js';
import { drawTopBar } from './hud.js';
import { rngFromSeed } from './rng.js';
const FILL = 'EEEEAAAIIOOONNRRTTLLSSUUDDGG';

function setup(G, params) {
  const board = (params && params.board) || { id: 'endless', name: 'Endless Fall', size: 5, seconds: 90, targetScore: 300, plants: ['WORD', 'GAME', 'FALL'] };
  const seed = ((params && params.seed) || G.seed || 1) * 104729 + board.size;
  const gen = generateGrid(board.size, board.plants || [], seed);
  G.wordfall = {
    board, size: board.size, cells: gen.grid.map(r => r.split('')),
    timer: createTimer(board.seconds), found: [], combo: 0, path: [], typed: '',
    rng: rngFromSeed(seed + 999), score: 0, done: false, wasDown: false,
    geom: { ox: 70, oy: 170, cell: (board.size >= 6 ? 76 : 88) + 6, size: board.size },
    target: board.targetScore || 300,
  };
  G.mode = 'wordfall'; G.session.score = 0;
  G.modeProgress = { cur: 0, max: board.targetScore || 300, label: `Target ${board.targetScore || 300}` };
}
function collapse(G, path) {
  const W = G.wordfall, size = W.size;
  const removed = new Set(path.map(([r, c]) => r + ',' + c));
  for (let c = 0; c < size; c++) {
    const keep = [];
    for (let r = size - 1; r >= 0; r--) if (!removed.has(r + ',' + c)) keep.unshift(W.cells[r][c]);
    while (keep.length < size) keep.unshift(FILL[Math.floor(W.rng() * FILL.length)]);
    for (let r = 0; r < size; r++) W.cells[r][c] = keep[r];
  }
  sfx('fall');
  // A refill can strand the player with no traceable word at all — detect it
  // and drop a fresh, plant-verified grid instead of running out the clock.
  if (!anyFindable(W.cells)) {
    const gen = generateGrid(W.size, W.board.plants || [], Math.floor(W.rng() * 1e9) + 17);
    W.cells = gen.grid.map(r => r.split(''));
    toast(G, 'Dead grid — fresh letters dropped!', 'info');
  }
}
// Is any dictionary word still traceable on this grid? Cheap letter-count
// pre-filter first, then the real path finder — used to rescue dead grids.
function anyFindable(cells) {
  const rows = cells.map(r => r.join(''));
  const counts = {};
  for (const row of rows) for (const ch of row) counts[ch] = (counts[ch] || 0) + 1;
  for (let n = 3; n <= 5; n++) {
    for (const w of wordsOfLength(n)) {
      const need = {};
      let ok = true;
      for (const ch of w) { need[ch] = (need[ch] || 0) + 1; if (need[ch] > (counts[ch] || 0)) { ok = false; break; } }
      if (ok && findPath(rows, w)) return true;
    }
  }
  return false;
}
function submitWord(G, word, path) {
  const W = G.wordfall;
  word = (word || '').toUpperCase();
  if (!word || word.length < 3) { toast(G, 'too short — 3+ letters', 'bad'); return false; }
  if (W.found.some(f => f.word === word)) { toast(G, 'already found', 'bad'); sfx('bad'); W.combo = 0; return false; }
  if (!isWord(word)) { toast(G, `'${word}' — not a word`, 'bad'); sfx('bad'); W.combo = 0; return false; }
  const p = path && path.length === word.length ? path : findPath(W.cells.map(r => r.join('')), word);
  if (!p) { toast(G, 'that word is not on the grid', 'bad'); W.combo = 0; return false; }
  W.combo++;
  const sc = wordScore(word.length, W.combo);
  W.score += sc; G.session.score = W.score; G.modeProgress.cur = W.score;
  G.session.streak = W.combo;
  W.found.push({ word, score: sc });
  toast(G, `${word} +${sc}`, 'good'); sfx('good'); spawnPop(G, 300, 200, `+${sc}`, PAL.good);
  collapse(G, p);
  return true;
}
function finish(G) {
  const W = G.wordfall; if (W.done) return; W.done = true;
  const won = W.score >= W.target;
  const stars = W.score >= W.target ? 3 : W.score >= W.target * 0.65 ? 2 : W.score >= W.target * 0.35 ? 1 : 0;
  if (won) sfx('win');
  // Share tiles grade each word by length: 5+ green, 4 yellow, 3 grey.
  const tiles = W.found.slice(0, 8).map(f => f.word.split('').slice(0, 8).map(() => f.word.length >= 5 ? 'good' : f.word.length === 4 ? 'near' : 'miss'));
  const longestWord = W.found.reduce((a, f) => (f.word.length > a.length ? f.word : a), '');
  G.finishRun({ mode: 'wordfall', stageId: W.board.id, replayParams: { board: W.board }, title: won ? 'Wordfall target reached!' : 'Wordfall — time up', score: W.score, stars, won, words: W.found.length, wordsFound: W.found.length, longestWord, lines: [`Found ${W.found.length} word(s) for ${W.score} pts (target ${W.target})`, W.found.map(f => f.word).join(', ') || 'No words banked'], share: [], tiles });
}
export function enter(G, params) { setup(G, params || {}); }
export function update(G, dt) {
  const W = G.wordfall; if (!W || W.done) return;
  W.timer.update(dt);
  if (W.timer.left <= 5 && W.timer.left + dt > 5) sfx('tick');
  tracePointer(G, W);
  // mouse release submits traced path
  if (W.wasDown && !G.input.pointer.down && W.path.length) { submitWord(G, pathWord(W), W.path.slice()); W.path = []; }
  W.wasDown = G.input.pointer.down;
  for (const ch of G.input.typed) { const u = ch.toUpperCase(); if (/[A-Z]/.test(u)) W.typed += u; }
  if (G.input.pressed.has('Backspace')) W.typed = W.typed.slice(0, -1);
  if (G.input.pressed.has('Enter')) { if (W.typed) { submitWord(G, W.typed, null); W.typed = ''; } else if (W.path.length) { submitWord(G, pathWord(W), W.path.slice()); W.path = []; } }
  if (G.input.pressed.has('Escape')) { if (W.path.length || W.typed) { W.path = []; W.typed = ''; } else G.screen = 'menu'; }
  if (W.timer.done) finish(G);
}
export function draw(G, c) {
  const W = G.wordfall; if (!W) return;
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'WORDFALL');
  text(c, `Trace or type words (3+ letters) before time runs out — banked letters fall away! Target: ${W.target} pts`, 640, 88, { size: 18, color: PAL.ink, align: 'center' });
  // Big timer chip — the clock is a HUD element, not a footnote.
  text(c, `⏱ ${Math.ceil(W.timer.left)}s`, 1212, 140, { size: 30, color: W.timer.left <= 10 ? PAL.bad : PAL.accent, align: 'right' });
  drawWordfall(c, W);
  // fix geom pitch for input: store pitch
  W.geom = { ox: 70, oy: 170, cell: (W.size >= 6 ? 76 : 88) + 6, size: W.size };
}
export default { enter, update, draw };
