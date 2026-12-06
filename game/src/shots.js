// shots.js — the one job: build deterministic screenshot scenes from ?shot= params.
// Each scene enters the REAL screen through the normal enter path, then scripts
// a believable mid-game state onto the real state objects (real stage/board
// data, real field names), so a screenshot can never show a dead game.
import { STAGES } from './ladder-stages.js';
import { BOARDS } from './wordfall-boards.js';
import { RACK_TIERS } from './rack-tiers.js';
import { rackWordScore } from './rack-scoring.js';

function base(G) {
  if (!G.session) G.session = { score: 0, streak: 0, hints: 3 };
  if (!G.input) G.input = { pressed: new Set(), typed: [], clicks: [], pointer: { x: 0, y: 0, down: false } };
}

export function applyShot(G, params) {
  const name = (params && (params.shot || params.name)) || '';
  const seed = Number((params && params.seed) || 7) || 7;
  G.shot = name; G.seed = seed;
  base(G);
  const go = (screen, p) => { if (G.enterScreen) G.enterScreen(screen, p || {}); else G.screen = screen; };

  if (name === 'title') {
    G.session.streak = 2;
    // A lived-in cover: the meta line shows real progression, not zeroes.
    if (G.save) {
      G.save.totalScore = 1240;
      G.save.bestByMode = { ladder: 480 };
      if (!G.save.daily) G.save.daily = { lastDate: '', streak: 0, history: {} };
      G.save.daily.streak = 2;
    }
    go('title', { seed });
  } else if (name === 'howto') {
    go('howto', { seed });
  } else if (name === 'ladder') {
    // Real stage L05 (CAT -> DAD, middle letter padlocked, par 3): the lock
    // is visible in the chain — this is the twist, shown in play.
    const stage = STAGES.find(s => s.id === 'L05') || STAGES[0];
    go('ladder', { stage });
    const L = G.ladder;
    if (L) {
      L.history = ['CAT', 'BAT'];
      L.current = 'BAT';
      L.attempt = 'BAD';
      L.selected = 2;
    }
    // One rung submitted (CAT -> BAT), the second typed (BAD). 560 is exactly
    // what the live preview shows after 1 move at par 3 (scoreForStage), and
    // the toast is the game's own submit toast, word for word.
    G.session.score = 560; G.session.streak = 3; G.session.hints = 2;
    G.modeProgress = { cur: 1, max: L ? L.limit : 9, label: 'Moves' };
    G.toasts = [{ msg: 'Good rung! BAT', kind: 'good', life: 999, max: 999 }];
  } else if (name === 'wordfall') {
    // Real board W4 (5x5 "Steady Shower"), six words banked. Every score is
    // wordScore(len, combo) with the combo rising 1..6: 10, 26, 60, 70, 44, 90.
    const board = BOARDS.find(b => b.id === 'W4') || BOARDS[3];
    go('wordfall', { board });
    const W = G.wordfall;
    if (W) {
      W.found = [
        { word: 'TEA', score: 10 },
        { word: 'GATE', score: 26 },
        { word: 'GRAPE', score: 60 },
        { word: 'WATER', score: 70 },
        { word: 'TABLE', score: 44 },
        { word: 'APPLE', score: 90 },
      ];
      W.score = 300;
      W.combo = 6;
      W.timer.left = 41;
      W.typed = 'TAB';
    }
    G.session.score = 300; G.session.streak = 6;
    G.modeProgress = { cur: 300, max: board.targetScore, label: `Target ${board.targetScore}` };
    G.toasts = [{ msg: 'APPLE +90', kind: 'good', life: 999, max: 999 }];
  } else if (name === 'rack') {
    // Real tier R1; bank four real solutions from the generated rack itself.
    const tier = RACK_TIERS[0];
    go('rack', { tier });
    const R = G.rack;
    if (R) {
      const picks = (R.solutions || []).filter(w => w.length >= 4 && w !== R.keyWord)
        .sort((a, b) => a.length - b.length).slice(0, 4);
      R.found = picks;
      R.score = picks.reduce((s, w) => s + rackWordScore(w.length), 0);
      R.timer.left = 24;
      R.hintShown = true;
      R.typed = picks.length ? picks[picks.length - 1].slice(0, 3) : '';
      G.session.score = R.score; G.session.streak = picks.length;
      G.modeProgress = { cur: R.score, max: tier.target, label: `Target ${tier.target}` };
      if (picks.length) G.toasts = [{ msg: `${picks[picks.length - 1]} +${rackWordScore(picks[picks.length - 1].length)}`, kind: 'good', life: 999, max: 999 }];
    }
  } else if (name === 'results') {
    // The completion of the L05 run from the ladder scene, in the exact
    // line format the real finish path produces (score 480 = par clear at
    // par 3 under scoreForStage).
    G.session.score = 480; G.session.streak = 3;
    G.lastResult = {
      mode: 'ladder', stageId: 'L05', title: 'Ladder cleared — CAT → DAD', score: 480, stars: 3, won: true,
      wordsFound: 4, longestWord: 'DAD',
      lines: ['CAT → DAD in 3 move(s), par 3', 'Path: CAT → BAT → BAD → DAD', 'You win — the goal word is yours!'],
      tiles: [
        ['miss', 'good', 'miss'],
        ['miss', 'good', 'miss'],
        ['miss', 'good', 'good'],
        ['good', 'good', 'good'],
      ],
      events: ['New best in ladder: 480', '+480 total score', '3 stars on L05', '+3 hint keys'],
    };
    go('results', {});
  }
  return G.screen;
}
