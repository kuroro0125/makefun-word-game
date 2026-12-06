// screens-title.js — the one job: the title screen, a live ladder demo behind the masthead.
import { PAL, FONTS } from './theme.js';
import { createDemo, updateDemo, demoBoard } from './demo-bot.js';
import { drawLadderBoard } from './ladder-render.js';
import { drawLockLegend } from './hud.js';
import { sfx } from './audio.js';
let demo = null;
export function enter(G, params) {
  demo = createDemo((params && params.seed) || (G && G.seed) || 7);
  if (G && G.shot === 'title') { // mid-path for screenshots
    for (let i = 0; i < 4; i++) updateDemo(demo, 1);
  }
}
export function update(G, dt) {
  if (demo) updateDemo(demo, dt);
  const inp = (G && G.input) || {};
  if ((inp.clicks && inp.clicks.length) || (inp.pressed && (inp.pressed.has('Enter') || inp.pressed.has(' ')))) { sfx('click'); G.screen = 'menu'; }
  else if (inp.pressed && (inp.pressed.has('h') || inp.pressed.has('H'))) { sfx('click'); G.screen = 'howto'; }
}
export function draw(G, c) {
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  // Left column: the masthead. Right column: the live demo, fully opaque
  // inside its own framed panel — the twist visible on the cover itself.
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = PAL.lock; c.font = `700 20px ${FONTS.hud}`; c.fillText('🔒  THE LOCKED-LETTER LADDER  🔒', 70, 148);
  c.fillStyle = PAL.ink; c.font = `700 92px ${FONTS.letter}`; c.fillText('WORDLOCK', 70, 248);
  c.fillStyle = PAL.accent; c.font = `27px ${FONTS.letter}`;
  c.fillText('Change one letter at a time.', 70, 336);
  c.fillText('The locked letters never move.', 70, 374);
  const save = (G && G.save) || {};
  const best = Math.max(0, ...Object.values(save.bestByMode || {}), save.totalScore ? 0 : 0);
  c.fillStyle = PAL.dim; c.font = `18px ${FONTS.hud}`;
  c.fillText(`Best score ${best}   ·   Total ${save.totalScore || 0}   ·   Daily streak ${((save.daily || {}).streak) || 0}`, 70, 448);
  drawLockLegend(c, 70, 512);
  const blink = Math.floor(((G && G.time) || 0) * 1.4) % 2 === 0;
  c.textAlign = 'left';
  c.fillStyle = blink ? PAL.accent : PAL.dim; c.font = `700 22px ${FONTS.hud}`;
  c.fillText('CLICK or press ENTER to play', 70, 596);
  c.fillStyle = PAL.dim; c.font = `700 22px ${FONTS.hud}`;
  c.fillText('H for how to play', 70, 632);
  c.fillStyle = PAL.faint; c.font = `14px ${FONTS.hud}`;
  c.fillText('Three modes: the Ladder · Wordfall · Rack Rush', 70, 692);
  c.fillText('— plus a new Daily Lock every day', 70, 716);
  if (demo) {
    c.fillStyle = PAL.panel; c.beginPath(); c.roundRect(730, 110, 490, 590, 14); c.fill();
    c.strokeStyle = PAL.panelEdge; c.stroke();
    c.fillStyle = PAL.dim; c.font = `13px ${FONTS.hud}`; c.fillText('LIVE DEMO — WATCH IT CLIMB', 758, 146);
    c.fillStyle = PAL.ink; c.font = `700 24px ${FONTS.letter}`;
    c.fillText(`${demo.start}  →  ${demo.goal}`, 758, 178);
    try {
      const b = demoBoard(demo);
      b.history = b.history.slice(-3); // keep the demo window inside its panel
      drawLadderBoard(c, b, { x: 765, y: 268, w: 420 });
    } catch {}
  }
  c.textAlign = 'left';
}
