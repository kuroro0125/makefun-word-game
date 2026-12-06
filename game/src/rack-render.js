// rack-render.js — rack tiles, typed word, found list, timer bar, key hint.
import { PAL } from './theme.js';
import { drawTile, text, panel } from './canvas-kit.js';
export function drawRack(c, R) {
  text(c, 'Type words from your rack — click tiles or use the keyboard, Enter to submit.', 70, 150, { size: 18, color: PAL.dim });
  const size = 84, totalW = R.rack.length * (size + 10) - 10;
  const sx = 640 - totalW / 2;
  R.geom = { x: sx, y: 300, size };
  for (let i = 0; i < R.rack.length; i++) drawTile(c, sx + i * (size + 10), 300, size, R.rack[i], {});
  text(c, 'YOUR WORD', 70, 260, { size: 14, color: PAL.faint });
  text(c, R.typed || '—', 70, 295, { size: 36, color: PAL.accent });
  // timer bar
  c.fillStyle = PAL.bg2; c.fillRect(70, 120, 1140, 14);
  c.fillStyle = R.timer.left <= 10 ? PAL.bad : PAL.good; c.fillRect(70, 120, 1140 * R.timer.frac, 14);
  text(c, `${Math.ceil(R.timer.left)}s`, 1180, 112, { size: 20, color: PAL.ink, align: 'right' });
  // key hint
  if (R.hintShown) {
    panel(c, 70, 430, 560, 80);
    text(c, `KEY WORD uses all ${R.rack.length} letters:  ${R.keyWord[0]} ${'_ '.repeat(R.rack.length - 1)}(+250)`, 90, 478, { size: 19, color: PAL.lock });
  } else {
    text(c, `Key-word clue appears at 30s left — the ${R.rack.length}-letter word is worth +250.`, 70, 478, { size: 16, color: PAL.faint });
  }
  // found list
  panel(c, 700, 430, 510, 250);
  text(c, `Found ${R.found.length} / ${R.solutions.length} possible`, 720, 465, { size: 18, color: PAL.accent });
  R.found.slice(-8).forEach((f, i) => text(c, f, 720, 498 + i * 24, { size: 17, color: PAL.ink }));
  // buttons
  panel(c, 1040, 692, 180, 50); text(c, 'SUBMIT ⏎', 1130, 724, { size: 18, color: PAL.ink, align: 'center' });
  panel(c, 60, 560, 180, 50); text(c, 'CLEAR (Esc)', 150, 592, { size: 18, color: PAL.ink, align: 'center' });
}
