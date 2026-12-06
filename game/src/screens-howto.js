// screens-howto.js — the one job: teach the whole game on one readable screen.
import { PAL, FONTS } from './theme.js';
import { HOWTO } from './howto-content.js';
import { drawLockGlyph, drawTopBar } from './hud.js';
import { sfx } from './audio.js';
export function enter(G, params) {}
export function update(G, dt) {
  const inp = (G && G.input) || {};
  if ((inp.clicks && inp.clicks.length) || (inp.pressed && inp.pressed.has('Escape'))) { sfx('click'); G.screen = G.fromScreen === 'title' ? 'title' : 'menu'; if (G.screen !== 'title' && !G.fromScreen) G.screen = 'menu'; }
}
function sectionText(s) {
  if (typeof s === 'string') return ['', s];
  return [s.heading || s.title || '', s.body || s.text || (Array.isArray(s.lines) ? s.lines.join(' ') : '')];
}
export function draw(G, c) {
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'HOW TO PLAY');
  c.fillStyle = PAL.panel; c.beginPath(); c.roundRect(70, 84, 1140, 640, 16); c.fill();
  c.strokeStyle = PAL.panelEdge; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle';
  const H = HOWTO || {};
  c.fillStyle = PAL.ink; c.font = `700 36px ${FONTS.letter}`; c.fillText(H.title || 'How to play WORDLOCK', 110, 126);
  c.fillStyle = PAL.accent; c.font = `700 18px ${FONTS.hud}`;
  // Wrap the twist line at ~100 chars so it never runs past the panel edge.
  const twistText = H.twist || 'Change one letter at a time. The locked letters never move.';
  { let line = '', ty = 160;
    for (const wd of String(twistText).split(' ')) { if ((line + ' ' + wd).length > 118) { c.fillText(line.trim(), 110, ty); ty += 24; line = wd + ' '; } else line += wd + ' '; }
    if (line.trim()) c.fillText(line.trim(), 110, ty); }
  // Mini ladder example CAT -> BAT -> BAD -> DAD: the middle A is padlocked
  // in EVERY word (it is the letter start and goal share) — the lock never
  // migrates, and each rung changes exactly one other letter.
  const words = ['CAT', 'BAT', 'BAD', 'DAD'];
  words.forEach((wd, wi) => {
    const x = 130 + wi * 180, y = 224;
    for (let i = 0; i < 3; i++) {
      const locked = i === 1;
      c.fillStyle = locked ? '#3a2f14' : PAL.tile; c.beginPath(); c.roundRect(x + i * 48, y, 42, 52, 7); c.fill();
      c.strokeStyle = locked ? PAL.lock : PAL.tileEdge; c.stroke();
      c.fillStyle = locked ? PAL.lock : PAL.ink; c.font = `700 26px ${FONTS.letter}`; c.textAlign = 'center'; c.fillText(wd[i], x + i * 48 + 21, y + 27); c.textAlign = 'left';
      if (locked) drawLockGlyph(c, x + i * 48 + 21, y + 62, 13);
    }
    if (wi < 3) { c.fillStyle = PAL.accent; c.font = `700 24px ${FONTS.hud}`; c.fillText('→', x + 150, y + 26); }
  });
  c.fillStyle = PAL.faint; c.font = `13px ${FONTS.hud}`; c.fillText('One letter changes per rung. The padlocked letter stays put for the whole climb.', 130, 320);
  let y = 356;
  const sections = Array.isArray(H.sections) ? H.sections : [
    { heading: 'The Ladder', body: 'Type a real word that differs from the rung below by exactly one letter. Reach the goal word in as few rungs as you can — par earns stars.' },
    { heading: 'Wordfall', body: 'Drag or click through the letter grid to spell words. Banked letters fall away and new letters drop in. Longer words score more.' },
    { heading: 'Rack Rush', body: 'You get a rack of letters and a ticking clock. Build as many real words as you can before time runs out.' },
    { heading: 'Hints & Daily', body: 'Hint keys reveal a letter. Earn keys from stars. A new Daily Lock arrives every day — keep the streak alive.' },
  ];
  for (const s of sections.slice(0, 5)) {
    const [head, body] = sectionText(s);
    if (head) { c.fillStyle = PAL.accent; c.font = `700 17px ${FONTS.hud}`; c.fillText(head, 110, y); y += 22; }
    c.fillStyle = PAL.dim; c.font = `15px ${FONTS.hud}`;
    if (Array.isArray(s.lines) && /control/i.test(head)) {
      // Controls read best one instruction per row, never run together.
      for (const ln of s.lines) { c.fillText('• ' + ln, 110, y); y += 18; }
      y += 6;
      continue;
    }
    // simple wrap at ~92 chars
    let line = '';
    for (const wd of String(body).split(' ')) { if ((line + ' ' + wd).length > 92) { c.fillText(line.trim(), 110, y); y += 18; line = wd + ' '; } else line += wd + ' '; }
    if (line.trim()) { c.fillText(line.trim(), 110, y); y += 20; }
  }
  c.fillStyle = PAL.accent; c.font = `700 17px ${FONTS.hud}`; c.fillText('CLICK or press Esc to go back', 110, Math.min(y + 16, 700));
}
