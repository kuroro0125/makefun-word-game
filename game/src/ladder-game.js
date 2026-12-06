// ladder-game.js — LOCKED-LETTER LADDER screen (playable ladder mode).
import { PAL } from './theme.js';
import { text, panel } from './canvas-kit.js';
import { isWord } from './dictionary.js';
import { solveLadder } from './ladder-solver.js';
import { randomValidatedPair } from './ladder-generator.js';
import { scoreForStage, starsFor, moveLimit } from './ladder-scoring.js';
import { drawLadderBoard, drawLadderExtras } from './ladder-render.js';
import { validateMove, handleLadderKeys, handleLadderClicks } from './ladder-input.js';
import { toast } from './feedback.js';
import { spawnPop } from './particles.js';
import { sfx } from './audio.js';
import { drawTopBar } from './hud.js';
import { rngFromSeed, seedFromString } from './rng.js';

function setup(G, params) {
  // The menu's Endless card passes a freshly generated pair as `generated`;
  // honour it so every Endless run really is a new ladder.
  let def = params && params.stage ? params.stage : (params && params.generated ? params.generated : null);
  let solution = def && def.path ? def.path : null;
  if (!def) {
    const seed = (params && params.seed) || G.seed || 1;
    // Endless variety: length and lock count rotate with the seed instead of
    // one fixed configuration forever.
    const len = 3 + (Math.abs(seed) % 3);
    const locks = Math.abs(seed >> 2) % 3;
    const gen = randomValidatedPair(rngFromSeed(seed * 7919 + 13), len, locks, 3, 6)
      || randomValidatedPair(rngFromSeed(seed * 31 + 7), 4, 1, 3, 5)
      || randomValidatedPair(rngFromSeed(seed * 31 + 7), 4, 0, 3, 6);
    def = gen || { start: 'COLD', goal: 'WARM', locks: [], par: 4 };
    solution = gen ? gen.path : null;
  }
  if (!solution) { const s = solveLadder(def.start, def.goal, def.locks || []); solution = s ? s.path : [def.start, def.goal]; }
  const par = def.par != null ? def.par : (solution.length - 1);
  G.ladder = {
    start: def.start, goal: def.goal, locks: def.locks || [], par,
    limit: moveLimit(par), current: def.start, history: [def.start],
    attempt: def.start, selected: 0, solution, stageId: def.id || 'endless',
    name: def.name || 'Endless Ladder', done: false, geom: null, def,
  };
  G.mode = 'ladder';
  G.session.score = 0;
  G.modeProgress = { cur: 0, max: moveLimit(par), label: `Moves / limit ${moveLimit(par)}` };
}
function submit(G) {
  const L = G.ladder;
  const attempt = (L.attempt || L.current).toUpperCase();
  const err = validateMove(L.current, attempt, L.locks, L.history, isWord);
  if (err) { toast(G, err === 'not a word' ? `'${attempt}' — not a word` : err, 'bad'); sfx('bad'); return; }
  L.history.push(attempt); L.current = attempt; L.attempt = attempt;
  const moves = L.history.length - 1;
  G.modeProgress.cur = moves;
  // Live score preview: what this run would score if finished now, so the
  // HUD score visibly rewards efficient climbing instead of sitting at 0.
  G.session.score = scoreForStage(moves, L.par);
  sfx('pop'); spawnPop(G, 640, 300, attempt, PAL.good);
  toast(G, `Good rung! ${attempt}`, 'good');
  if (attempt === L.goal) finish(G, true);
  else if (moves >= L.limit) finish(G, false);
}
function useHint(G) {
  const L = G.ladder;
  if (G.session.hints <= 0 && (!G.save || G.save.hintTokens <= 0)) { toast(G, 'No hint tokens left', 'bad'); return; }
  if (G.save && G.save.hintTokens > 0) G.save.hintTokens--; else G.session.hints--;
  // Re-solve from the player's CURRENT word — they may have left the
  // precomputed solution path, and the hint must be legal from where they
  // actually stand. (Moves are reversible, so a path always exists.)
  const sol = solveLadder(L.current, L.goal, L.locks);
  const next = sol && sol.path.length > 1 ? sol.path[1] : null;
  if (next) {
    // A hint names the POSITION to change, never the letter — the player
    // still has to find the word themselves.
    let pos = 0;
    for (let i = 0; i < L.current.length; i++) if (next[i] !== L.current[i]) { pos = i; break; }
    L.selected = pos;
    toast(G, `Hint: change letter ${pos + 1}`, 'info'); sfx('lock');
  }
}
function undoRung(G) {
  const L = G.ladder;
  if (!L || L.done || L.history.length <= 1) return;
  L.history.pop();
  L.current = L.history[L.history.length - 1];
  L.attempt = L.current;
  const moves = L.history.length - 1;
  G.modeProgress.cur = moves;
  G.session.score = scoreForStage(moves, L.par);
  toast(G, 'Rung undone', 'info'); sfx('click');
}
function finish(G, won) {
  const L = G.ladder; if (L.done) return; L.done = true;
  const moves = L.history.length - 1;
  const score = won ? scoreForStage(moves, L.par) : Math.max(0, moves * 10);
  const stars = won ? starsFor(moves, L.par) : 0;
  G.session.score = score; if (won) sfx('win');
  const tiles = L.history.map(w => w.split('').map((ch, i) => ch === L.goal[i] ? 'good' : (L.goal.includes(ch) ? 'near' : 'miss')));
  const longestWord = L.history.reduce((a, b) => (b.length > a.length ? b : a), '');
  G.finishRun({ mode: 'ladder', stageId: L.stageId, daily: !!(L.def && L.def.daily), replayParams: { stage: L.def }, title: won ? `Ladder cleared — ${L.start} → ${L.goal}` : `Out of moves — ${L.start} → ${L.goal}`, score, stars, won, words: moves, wordsFound: L.history.length, longestWord, lines: [`${L.start} → ${L.goal} in ${moves} move(s), par ${L.par}`, `Path: ${L.history.join(' → ')}`, won ? 'You win — the goal word is yours!' : 'Game over — the move limit ran out. Try a shorter route.'], share: [], tiles });
}
export function enter(G, params) { setup(G, params || {}); }
export function update(G, dt) {
  const L = G.ladder; if (!L || L.done) return;
  const clickAct = handleLadderClicks(G, L, L.geom);
  if (clickAct === 'hint') useHint(G);
  if (clickAct === 'reset-attempt') L.attempt = L.current;
  for (const cl of G.input.clicks) if (cl.x >= 60 && cl.x <= 300 && cl.y >= 450 && cl.y <= 500) undoRung(G);
  // Backspace with an untouched attempt takes back the last rung instead.
  if (G.input.pressed.has('Backspace') && L.attempt === L.current && L.history.length > 1) { undoRung(G); return; }
  const keyAct = handleLadderKeys(G, L);
  if (keyAct === 'submit') submit(G);
  else if (keyAct === 'locked') { toast(G, 'That letter is locked', 'bad'); sfx('bad'); }
  if (G.input.pressed.has('Escape')) G.screen = 'menu';
}
export function draw(G, c) {
  const L = G.ladder; if (!L) return;
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'LOCKED-LETTER LADDER');
  text(c, `Climb ${L.start} → ${L.goal}: change one letter at a time. Goal: reach ${L.goal} in ≤ ${L.limit} moves.`, 640, 88, { size: 19, color: PAL.ink, align: 'center' });
  drawLadderExtras(c, L, L.history.length - 1, L.par, L.limit);
  L.geom = drawLadderBoard(c, L, { x: 340, y: 170, w: 600 });
  panel(c, 980, 390, 240, 50); text(c, `💡 HINT (${G.save ? G.save.hintTokens : G.session.hints} left)`, 1100, 422, { size: 17, color: PAL.ink, align: 'center' });
  panel(c, 60, 390, 240, 50); text(c, 'RESET WORD', 180, 422, { size: 17, color: PAL.ink, align: 'center' });
  panel(c, 60, 450, 240, 50); text(c, 'UNDO RUNG', 180, 482, { size: 17, color: PAL.ink, align: 'center' });
  text(c, 'Enter: play word • ←/→: choose letter • Backspace: restore / undo • Esc: menu', 640, 760, { size: 15, color: PAL.faint, align: 'center' });
}
export default { enter, update, draw };
