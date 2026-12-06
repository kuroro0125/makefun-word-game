// rack-input.js — rack typing buffer and Enter handling.
export function handleRackKeys(G, R) {
  for (const ch of G.input.typed) {
    const up = ch.toUpperCase();
    if (/[A-Z]/.test(up) && R.typed.length < R.rack.length) R.typed += up;
  }
  if (G.input.pressed.has('Backspace')) R.typed = R.typed.slice(0, -1);
  if (G.input.pressed.has('Escape')) R.typed = '';
  if (G.input.pressed.has('Enter')) return 'submit';
  return null;
}
export function handleRackClicks(G, R) {
  for (const cl of G.input.clicks) {
    // rack tiles row at y=300, tiles start x computed in render (stored on R.geom)
    if (R.geom && cl.y >= R.geom.y && cl.y <= R.geom.y + R.geom.size) {
      for (let i = 0; i < R.rack.length; i++) {
        const tx = R.geom.x + i * (R.geom.size + 10);
        if (cl.x >= tx && cl.x <= tx + R.geom.size) { if (R.typed.length < R.rack.length) R.typed += R.rack[i]; }
      }
    }
    if (cl.x >= 1040 && cl.x <= 1220 && cl.y >= 692 && cl.y <= 742) return 'submit';
    if (cl.x >= 60 && cl.x <= 240 && cl.y >= 560 && cl.y <= 610) return 'clear';
  }
  return null;
}
