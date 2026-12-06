// sfx.js — the one job: hold the note-sequence data the audio engine plays.
export const SEQUENCES = {
  win:  [ { f: 523.25, d: 0.12 }, { f: 659.25, d: 0.12 }, { f: 783.99, d: 0.22 } ],
  good: [ { f: 659.25, d: 0.09 }, { f: 880.0, d: 0.12 } ],
  lock: [ { f: 392.0, d: 0.08 }, { f: 392.0, d: 0.08 } ],
};
export function note(freq, t0, dur, type = 'sine') { return { freq, t0, dur, type }; }
