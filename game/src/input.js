// input.js — keyboard + pointer listeners filling G.input queues.
export function attachInput(G, canvas) {
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(k)) e.preventDefault();
    // Single characters go to BOTH queues: `typed` feeds text entry, and
    // `pressed` lets screens poll one-key shortcuts (H, M, R, C, Space).
    if (k.length === 1) { G.input.typed.push(k); G.input.pressed.add(k); }
    else G.input.pressed.add(k);
  });
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }
  canvas.addEventListener('pointermove', (e) => { const p = toGame(e); G.input.pointer.x = p.x; G.input.pointer.y = p.y; });
  canvas.addEventListener('pointerdown', (e) => { const p = toGame(e); G.input.pointer.x = p.x; G.input.pointer.y = p.y; G.input.pointer.down = true; });
  canvas.addEventListener('pointerup', (e) => { const p = toGame(e); G.input.pointer.down = false; G.input.clicks.push({ x: p.x, y: p.y }); });
  canvas.addEventListener('pointerleave', () => { G.input.pointer.down = false; });
}
export function clearInput(G) { G.input.typed.length = 0; G.input.clicks.length = 0; G.input.pressed.clear(); }
