// screens-records.js — the one job: the ledger of everything the player has earned.
import { PAL, FONTS } from './theme.js';
import { recordsLines } from './records.js';
import { STAGES } from './ladder-stages.js';
import { CHAPTERS } from './chapters.js';
import { starsInChapter } from './campaign.js';
import { drawTopBar } from './hud.js';
import { sfx } from './audio.js';
export function enter(G, params) {}
export function update(G, dt) {
  const inp = (G && G.input) || {};
  if ((inp.clicks && inp.clicks.length) || (inp.pressed && inp.pressed.has('Escape'))) { sfx('click'); G.screen = 'menu'; }
}
export function draw(G, c) {
  const save = (G && G.save) || {};
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'RECORDS');
  c.fillStyle = PAL.panel; c.beginPath(); c.roundRect(90, 90, 520, 560, 14); c.fill(); c.strokeStyle = PAL.panelEdge; c.stroke();
  c.fillStyle = PAL.panel; c.beginPath(); c.roundRect(650, 90, 540, 560, 14); c.fill(); c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = PAL.ink; c.font = `700 24px ${FONTS.hud}`; c.fillText('The ledger', 120, 122);
  let y = 162; c.font = `17px ${FONTS.hud}`;
  for (const line of recordsLines(save)) { c.fillStyle = PAL.dim; c.fillText(line, 120, y); y += 30; }
  c.fillStyle = PAL.ink; c.font = `700 24px ${FONTS.hud}`; c.fillText('Chapters & daily', 680, 122);
  y = 162;
  for (const ch of CHAPTERS) {
    const n = STAGES.filter(s => s.chapter === ch.id).length;
    c.fillStyle = PAL.dim; c.font = `16px ${FONTS.hud}`;
    c.fillText(`${ch.name}: ${starsInChapter(save, ch.id)}/${n * 3}★`, 680, y); y += 28;
  }
  y += 14; c.fillStyle = PAL.accent; c.font = `700 17px ${FONTS.hud}`; c.fillText('Daily — last 7 days', 680, y); y += 28;
  const hist = ((save.daily || {}).history) || {};
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; days.push(k); }
  c.font = `15px ${FONTS.hud}`;
  for (const k of days) { c.fillStyle = hist[k] ? PAL.good : PAL.faint; c.fillText(`${k}   ${hist[k] ? hist[k] + ' pts' : '— not played'}`, 680, y); y += 24; }
  c.fillStyle = PAL.accent; c.font = `700 16px ${FONTS.hud}`; c.fillText('CLICK or press Esc to go back', 680, 610);
}
