// ladder-input.js — ladder typing buffer, tile clicks, submit handling helpers.
export function validateMove(current, attempt, locks, history, isWordFn) {
  if (!attempt || attempt.length !== current.length) return 'change exactly one letter';
  let diff = 0, diffIdx = -1;
  for (let i = 0; i < current.length; i++) if (attempt[i] !== current[i]) { diff++; diffIdx = i; }
  if (diff !== 1) return 'change exactly one letter';
  if (locks.includes(diffIdx)) return 'that letter is locked';
  if (history.includes(attempt)) return 'already used';
  if (!isWordFn(attempt)) return 'not a word';
  return null;
}
export function handleLadderKeys(G, L) {
  // returns 'submit' | 'locked' | null ; mutates L.attempt / L.selected
  let hitLock = false;
  for (const ch of G.input.typed) {
    const up = ch.toUpperCase();
    if (/[A-Z]/.test(up)) {
      if (L.selected >= 0 && L.selected < L.current.length) {
        const arr = (L.attempt || L.current).split('');
        if (!L.locks.includes(L.selected)) { arr[L.selected] = up; L.attempt = arr.join(''); }
        else hitLock = true; // typing on a padlocked tile must say so, not swallow
        L.selected = Math.min(L.current.length - 1, L.selected + 1);
      }
    }
  }
  if (G.input.pressed.has('Backspace')) {
    L.selected = Math.max(0, L.selected - 1);
    const arr = (L.attempt || L.current).split(''); arr[L.selected] = L.current[L.selected]; L.attempt = arr.join('');
  }
  if (G.input.pressed.has('ArrowLeft')) L.selected = Math.max(0, L.selected - 1);
  if (G.input.pressed.has('ArrowRight')) L.selected = Math.min(L.current.length - 1, L.selected + 1);
  if (G.input.pressed.has('Enter')) return 'submit';
  return hitLock ? 'locked' : null;
}
export function handleLadderClicks(G, L, geom) {
  for (const cl of G.input.clicks) {
    if (!geom) continue;
    for (let i = 0; i < L.current.length; i++) {
      const tx = geom.x + i * geom.gap, ty = geom.attemptY;
      if (cl.x >= tx && cl.x <= tx + geom.size && cl.y >= ty && cl.y <= ty + geom.size) L.selected = i;
    }
    // hint button region
    if (cl.x >= 980 && cl.x <= 1220 && cl.y >= 390 && cl.y <= 440) return 'hint';
    if (cl.x >= 60 && cl.x <= 300 && cl.y >= 390 && cl.y <= 440) return 'reset-attempt';
  }
  return null;
}
