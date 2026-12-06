// screens-results.js — the one job: celebrate a finished run and show its share grid.
import { PAL, FONTS } from './theme.js';
import { shareText } from './share-grid.js';
import { drawTopBar } from './hud.js';
import { sfx } from './audio.js';
let playedWin = false;
export function enter(G, params) { playedWin = false; }
export function update(G, dt) {
  // No win jingle here: each mode's finish() already plays it — replaying it
  // on this screen double-fired the sound.
  const inp = (G && G.input) || {};
  if (inp.pressed && inp.pressed.has('Enter')) { sfx('click'); G.screen = G.lastResult && G.lastResult.mode ? G.lastResult.mode : 'ladder'; if (G.enterScreen && G.lastResult) G.enterScreen(G.screen, G.lastResult.replayParams || {}); }
  else if (inp.pressed && (inp.pressed.has('m') || inp.pressed.has('M'))) { sfx('click'); G.screen = 'menu'; }
  else if (inp.pressed && (inp.pressed.has('r') || inp.pressed.has('R'))) { sfx('click'); G.screen = 'records'; }
  for (const cl of (inp.clicks || [])) { if (cl.y > 690) { sfx('click'); G.screen = 'menu'; return; } }
}
export function draw(G, c) {
  const r = (G && G.lastResult) || { mode: 'ladder', title: 'Run complete', score: 0, stars: 0, won: false, lines: [], tiles: [] };
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'RESULTS');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = r.won ? PAL.good : PAL.accent; c.font = `700 44px ${FONTS.letter}`;
  c.fillText(r.title || 'Run complete', 640, 118);
  c.fillStyle = PAL.faint; c.font = `13px ${FONTS.hud}`; c.fillText('SCORE', 640, 160);
  c.fillStyle = PAL.ink; c.font = `700 84px ${FONTS.hud}`; c.fillText(String(r.score || 0), 640, 212);
  // stars
  for (let i = 0; i < 3; i++) {
    const x = 590 + i * 52, y = 272;
    c.fillStyle = i < (r.stars || 0) ? PAL.accent : PAL.tile; c.font = `38px ${FONTS.hud}`; c.fillText(i < (r.stars || 0) ? '★' : '☆', x, y);
  }
  c.textAlign = 'left';
  let y = 322;
  c.font = `17px ${FONTS.hud}`;
  for (const line of (r.lines || [])) { c.fillStyle = PAL.dim; c.fillText(line, 240, y); y += 26; }
  // share grid
  const grid = shareText(r).split('\n');
  c.fillStyle = PAL.panel; c.beginPath(); c.roundRect(700, 300, 380, Math.max(120, grid.length * 23 + 24), 12); c.fill(); c.strokeStyle = PAL.panelEdge; c.stroke();
  c.font = `14px ${FONTS.hud}`; let gy = 324;
  for (const line of grid) { c.fillStyle = PAL.ink; c.fillText(line, 722, gy); gy += 23; }
  const events = r.events || [];
  if (events.length) {
    let ey = Math.max(y + 10, 470);
    c.fillStyle = PAL.accent; c.font = `700 15px ${FONTS.hud}`; c.fillText('RECORDS', 240, ey); ey += 24;
    c.font = `15px ${FONTS.hud}`;
    for (const e of events) { c.fillStyle = PAL.good; c.fillText('• ' + e, 240, ey); ey += 22; }
  }
  c.textAlign = 'center'; c.fillStyle = PAL.accent; c.font = `700 19px ${FONTS.hud}`;
  c.fillText('ENTER play again    ·    M menu    ·    R records', 640, 716);
  c.textAlign = 'left';
}
