// config.js — constants: canvas size, mode ids, scoring values.
export const WIDTH = 1280;
export const HEIGHT = 800;
export const MODES = { LADDER: 'ladder', WORDFALL: 'wordfall', RACK: 'rack', DAILY: 'daily' };
export const SCORING = {
  ladderBase: 300, ladderPerMoveSaved: 40, ladderHintCost: 0,
  wordfallBase: [0,0,0,10,20,40,70,110,160,220],
  rackBase: [0,0,0,10,20,40,70,110],
  rackKeyBonus: 250,
  moveSlack: 6,
};
