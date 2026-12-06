// state.js — createGame(): the single shared game state object G.
export function createGame() {
  return {
    screen: 'title', time: 0, seed: 1,
    input: { pressed: new Set(), typed: [], clicks: [], pointer: { x: 0, y: 0, down: false } },
    save: null,
    session: { score: 0, streak: 0, hints: 3 },
    mode: null,
    modeProgress: { cur: 0, max: 0, label: '' },
    ladder: null, wordfall: null, rack: null,
    lastResult: null, shot: null, finishRun: null,
    particles: [], toasts: [], screenParams: null,
  };
}
