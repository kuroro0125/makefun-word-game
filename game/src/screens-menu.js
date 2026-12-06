// screens-menu.js — the one job: mode and campaign selection.
import { PAL, FONTS } from './theme.js';
import { STAGES } from './ladder-stages.js';
import { CHAPTERS } from './chapters.js';
import { chapterUnlocked, stageUnlocked, totalStars, starsInChapter } from './campaign.js';
import { dailyChallenge, todayKey, mulberry, dailySeed } from './daily.js';
import { randomValidatedPair } from './ladder-generator.js';
import { drawTopBar } from './hud.js';
import { sfx } from './audio.js';
import { BOARDS } from './wordfall-boards.js';
import { RACK_TIERS as TIERS } from './rack-tiers.js';
let cards = [];
function card(c, G, x, y, w, h, title, sub, opts = {}) {
  const locked = !!opts.locked;
  c.fillStyle = locked ? PAL.bg2 : PAL.panel; c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
  c.strokeStyle = opts.hot ? PAL.accent : PAL.panelEdge; c.lineWidth = opts.hot ? 2 : 1; c.stroke(); c.lineWidth = 1;
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = locked ? PAL.faint : PAL.ink; c.font = `700 19px ${FONTS.hud}`; c.fillText(title, x + 16, y + 26);
  c.fillStyle = locked ? PAL.faint : PAL.dim; c.font = `13px ${FONTS.hud}`;
  const words = String(sub || '').split(' ');
  let line = '', ly = y + 52;
  for (const wd of words) { if ((line + ' ' + wd).trim().length > 34) { c.fillText(line.trim(), x + 16, ly); ly += 17; line = wd + ' '; } else line += wd + ' '; }
  if (line.trim()) c.fillText(line.trim(), x + 16, ly);
  if (opts.badge) { c.fillStyle = PAL.accent; c.font = `700 13px ${FONTS.hud}`; c.textAlign = 'right'; c.fillText(opts.badge, x + w - 14, y + 24); c.textAlign = 'left'; }
  cards.push({ x, y, w, h, action: opts.action, locked });
}
export function enter(G, params) { cards = []; }
export function update(G, dt) {
  const inp = (G && G.input) || {};
  if (inp.pressed && inp.pressed.has('Escape')) { G.screen = 'title'; return; }
  for (const cl of (inp.clicks || [])) {
    for (const cd of cards) {
      if (cd.locked || !cd.action) continue;
      if (cl.x >= cd.x && cl.x <= cd.x + cd.w && cl.y >= cd.y && cl.y <= cd.y + cd.h) { sfx('click'); cd.action(G); return; }
    }
  }
}
export function draw(G, c) {
  cards = [];
  c.fillStyle = PAL.bg; c.fillRect(0, 0, 1280, 800);
  drawTopBar(c, G, 'CHOOSE YOUR LOCK');
  const save = (G && G.save) || { stars: {}, daily: { streak: 0 } };
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = PAL.ink; c.font = `700 26px ${FONTS.hud}`; c.fillText('Campaign chapters', 40, 92);
  CHAPTERS.forEach((ch, i) => {
    const x = 40 + i * 302, unlocked = chapterUnlocked(save, ch);
    const stages = STAGES.filter(s => s.chapter === ch.id);
    const firstOpen = stages.find(s => stageUnlocked(save, s) && !((save.stars || {})[s.id] > 0)) || stages.find(s => stageUnlocked(save, s));
    card(c, G, x, 112, 282, 108, `${i + 1}. ${ch.name}`, unlocked ? (ch.blurb || '') : `Needs ${ch.unlockStars}★ to open`, {
      locked: !unlocked, badge: `${starsInChapter(save, ch.id)}/${stages.length * 3}★`,
      action: firstOpen ? (g) => { g.screen = 'ladder'; g.screenParams = { stage: firstOpen }; if (g.enterScreen) g.enterScreen('ladder', { stage: firstOpen }); } : null,
    });
  });
  c.fillStyle = PAL.ink; c.font = `700 26px ${FONTS.hud}`; c.fillText('Modes', 40, 252);
  card(c, G, 40, 272, 282, 118, 'THE LADDER', 'Campaign stages: climb rung by rung, one letter at a time.', { hot: true, badge: `${STAGES.length} stages`, action: (g) => { const s = STAGES.find(st => stageUnlocked(g.save, st)) || STAGES[0]; g.screen = 'ladder'; g.screenParams = { stage: s }; if (g.enterScreen) g.enterScreen('ladder', { stage: s }); } });
  card(c, G, 342, 272, 282, 118, 'WORDFALL', 'Hunt words in the grid. Banked letters fall away.', { badge: '9 boards', action: (g) => { g.screen = 'wordfall'; g.screenParams = { board: BOARDS[0] }; if (g.enterScreen) g.enterScreen('wordfall', { board: BOARDS[0] }); } });
  card(c, G, 644, 272, 282, 118, 'RACK RUSH', 'Beat the clock: unscramble the rack into real words.', { badge: '3 tiers', action: (g) => { g.screen = 'rack'; g.screenParams = { tier: TIERS[0] }; if (g.enterScreen) g.enterScreen('rack', { tier: TIERS[0] }); } });
  const dc = (() => { try { return dailyChallenge(mulberry(dailySeed())); } catch { return null; } })();
  card(c, G, 946, 272, 294, 118, 'DAILY LOCK', dc ? `${todayKey()} · ${dc.start} → ${dc.goal} · streak ${((save.daily || {}).streak) || 0}` : 'A fresh ladder every day.', { hot: true, badge: 'TODAY', action: (g) => { if (!dc) return; g.screen = 'ladder'; g.screenParams = { stage: dc }; if (g.enterScreen) g.enterScreen('ladder', { stage: dc }); } });
  c.fillStyle = PAL.ink; c.font = `700 20px ${FONTS.hud}`; c.fillText('More boards & tiers', 40, 424);
  BOARDS.forEach((b, i) => card(c, G, 40 + (i % 5) * 244, 448 + Math.floor(i / 5) * 70, 228, 62, b.name, `${b.size}×${b.size} · ${b.seconds}s · target ${b.targetScore}`, { action: (g) => { g.screen = 'wordfall'; g.screenParams = { board: b }; if (g.enterScreen) g.enterScreen('wordfall', { board: b }); } }));
  TIERS.forEach((t, i) => card(c, G, 40 + i * 244, 596, 228, 62, t.name, `${t.rackSize} letters · ${t.seconds}s`, { action: (g) => { g.screen = 'rack'; g.screenParams = { tier: t }; if (g.enterScreen) g.enterScreen('rack', { tier: t }); } }));
  card(c, G, 788, 596, 228, 62, 'ENDLESS LADDER', 'A fresh validated pair, forever.', { action: (g) => { const rng = mulberry(((g.seed || 1) ^ Date.now()) >>> 0); const gen = randomValidatedPair(rng, 4, 1, 4, 7); g.screen = 'ladder'; g.screenParams = { generated: gen }; if (g.enterScreen) g.enterScreen('ladder', { generated: gen }); } });
  card(c, G, 1036, 596, 204, 62, 'RECORDS', `${totalStars(save)}★ · score ${save.totalScore || 0}`, { action: (g) => { g.screen = 'records'; } });
  card(c, G, 40, 674, 300, 62, 'HOW TO PLAY', 'The rules, in one screen.', { action: (g) => { g.screen = 'howto'; } });
  // Stage strip: every unlocked stage is directly replayable, so a player
  // can always go back and earn the stars a chapter gate needs.
  c.fillStyle = PAL.dim; c.font = `700 15px ${FONTS.hud}`; c.fillText('Campaign stages — click any unlocked stage to replay it for stars', 360, 690);
  STAGES.forEach((s, i) => {
    const x = 360 + i * 53.7, y = 706, w = 50, h = 40;
    const un = stageUnlocked(save, s);
    const st = (save.stars || {})[s.id] || 0;
    c.fillStyle = un ? PAL.panel : PAL.bg2; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill();
    c.strokeStyle = PAL.panelEdge; c.lineWidth = 1; c.stroke();
    c.textAlign = 'center';
    c.fillStyle = un ? PAL.ink : PAL.faint; c.font = `700 14px ${FONTS.hud}`; c.fillText(String(i + 1).padStart(2, '0'), x + w / 2, y + 13);
    c.font = `10px ${FONTS.hud}`; c.fillStyle = un ? PAL.accent : PAL.faint; c.fillText(un ? '★'.repeat(st) + '☆'.repeat(3 - st) : '🔒', x + w / 2, y + 31);
    c.textAlign = 'left';
    cards.push({ x, y, w, h, locked: !un, action: un ? (g) => { g.screen = 'ladder'; g.screenParams = { stage: s }; if (g.enterScreen) g.enterScreen('ladder', { stage: s }); } : null });
  });
  c.fillStyle = PAL.faint; c.font = `13px ${FONTS.hud}`; c.fillText('Click a card to play · Esc for title', 40, 762);
}
export { BOARDS, TIERS };
