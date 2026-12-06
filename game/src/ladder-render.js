// ladder-render.js — draws the ladder board (shared by game + demo/title).
import { PAL, FONTS } from './theme.js';
import { drawTile, text, panel } from './canvas-kit.js';
export function drawLadderBoard(c, board, opts = {}) {
  const x = opts.x ?? 340, y = opts.y ?? 170, w = opts.w ?? 600;
  const len = board.current.length;
  const size = Math.min(72, (w - (len - 1) * 10) / len);
  const totalW = len * size + (len - 1) * 10;
  const sx = x + (w - totalW) / 2;
  // goal banner
  text(c, 'GOAL', sx, y - 44, { size: 14, color: PAL.faint, align: 'left' });
  for (let i = 0; i < len; i++) {
    drawTile(c, sx + i * (size + 10), y - 38, size * 0.72, board.goal[i], { state: 'goal', locked: board.locks.includes(i) });
  }
  // history
  let hy = y + 30;
  const rows = [...board.history];
  for (const word of rows.slice(-5)) {
    for (let i = 0; i < len; i++) drawTile(c, sx + i * (size + 10), hy, size, word[i], { locked: board.locks.includes(i) });
    hy += size + 8;
  }
  // attempt row
  text(c, 'YOUR WORD — type or click a tile, Enter to play', sx, hy + 16, { size: 14, color: PAL.dim });
  hy += 24;
  for (let i = 0; i < len; i++) {
    const ch = board.attempt ? (board.attempt[i] || '') : (board.current[i] || '');
    drawTile(c, sx + i * (size + 10), hy, size, ch, { state: board.selected === i ? 'sel' : 'normal', locked: board.locks.includes(i) });
  }
  return { x: sx, y: hy, size, gap: size + 10, attemptY: hy };
}
export function drawLadderExtras(c, board, moves, par, limit) {
  panel(c, 60, 170, 240, 190);
  text(c, 'How to climb', 80, 205, { size: 20, color: PAL.accent });
  text(c, 'Change exactly ONE letter', 80, 238, { size: 16, color: PAL.ink });
  text(c, 'per move. Every word', 80, 262, { size: 16, color: PAL.ink });
  text(c, 'must be a real word.', 80, 286, { size: 16, color: PAL.ink });
  text(c, '🔒 LOCKED letters', 80, 318, { size: 15, color: PAL.lock });
  text(c, 'never change', 80, 340, { size: 15, color: PAL.lock });
  // moves / par meter
  panel(c, 980, 170, 240, 190);
  text(c, `Moves  ${moves}`, 1000, 210, { size: 22, color: PAL.ink });
  text(c, `Par  ${par}`, 1000, 246, { size: 18, color: PAL.dim });
  text(c, `Limit  ${limit}`, 1000, 276, { size: 18, color: moves > par ? PAL.accent2 : PAL.dim });
  const frac = Math.min(1, moves / Math.max(1, limit));
  c.fillStyle = PAL.bg2; c.fillRect(1000, 296, 200, 16);
  c.fillStyle = frac > 0.8 ? PAL.bad : PAL.good; c.fillRect(1000, 296, 200 * frac, 16);
  text(c, '★ on par  ★★ +2  ★ +4', 1000, 340, { size: 13, color: PAL.faint });
}
