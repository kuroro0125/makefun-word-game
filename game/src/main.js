// main.js — boot, screen registry, input wiring, finishRun + save updates.
import { createGame } from './state.js';
import { attachInput, clearInput } from './input.js';
import { startLoop } from './loop.js';
import { loadSave, storeSave } from './save.js';
import { applyResult } from './records.js';
import { updateParticles, drawParticles } from './particles.js';
import { updateToasts, drawToasts } from './feedback.js';
import * as ladderGame from './ladder-game.js';
import * as wordfallGame from './wordfall-game.js';
import * as rackGame from './rack-game.js';
import * as titleScr from './screens-title.js';
import * as menuScr from './screens-menu.js';
import * as howtoScr from './screens-howto.js';
import * as resultsScr from './screens-results.js';
import * as recordsScr from './screens-records.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const G = createGame();
G.save = loadSave();
if (G.save && typeof G.save.hintTokens === 'number') G.session.hints = G.save.hintTokens;

// Wrap screens so particles/toasts overlay every screen and input clears per frame.
function wrap(mod) {
  return {
    enter: mod.enter ? (g, p) => mod.enter(g, p) : () => {},
    update: (g, dt) => { if (mod.update) mod.update(g, dt); updateParticles(g, dt); updateToasts(g, dt); },
    draw: (g, c) => { if (mod.draw) mod.draw(g, c); drawParticles(g, c); drawToasts(g, c); clearInput(g); },
  };
}
export const registry = {
  title: wrap(titleScr), menu: wrap(menuScr), howto: wrap(howtoScr),
  ladder: wrap(ladderGame), wordfall: wrap(wordfallGame), rack: wrap(rackGame),
  results: wrap(resultsScr), records: wrap(recordsScr),
};
export function goTo(name, params) {
  G.screen = name; G.screenParams = params || null;
  const s = registry[name]; if (s && s.enter) s.enter(G, params || {});
}
G.goTo = goTo;
G.enterScreen = goTo; // META screens/shots navigate via enterScreen; same contract.
G.finishRun = (result) => {
  G.lastResult = result;
  try {
    const events = applyResult(G.save, result);
    if (events) { G.resultEvents = events; result.events = events; }
    storeSave(G.save);
  } catch (e) { /* save is best-effort; never block results screen */ }
  // Advance the session seed so the next generated run (Wordfall board,
  // Rack, generated ladder) differs from the last — the date seed only
  // guarantees everyone starts the day on the same first board.
  G.seed = ((G.seed || 1) * 1103515245 + 12345) % 1000003;
  goTo('results', { result });
};

attachInput(G, canvas);
// Seed the session from the calendar day so endless/daily runs are
// reproducible for everyone playing on the same date.
G.seed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')) % 100000;
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  G.shot = params.get('shot');
  // applyShot reads a plain object ({shot, seed}), not URLSearchParams.
  applyShot(G, { shot: params.get('shot'), seed: params.get('seed') }, goTo);
} else {
  goTo('title', {});
}
startLoop(G, registry, canvas);
export { G };
