// loop.js — fixed-step game loop (120 Hz updates, draw each RAF).
export function startLoop(G, registry, canvas) {
  const c = canvas.getContext('2d');
  let last = performance.now(), acc = 0;
  const STEP = 1 / 120;
  function frame(now) {
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.05) dt = 0.05;
    acc += dt;
    const scr = () => registry[G.screen];
    while (acc >= STEP) {
      G.time += STEP;
      const s = scr(); if (s && s.update) s.update(G, STEP);
      // Consume one-shot queues after the FIRST step that saw them, so a
      // keystroke typed once is never applied twice by later fixed steps.
      G.input.typed.length = 0; G.input.clicks.length = 0; G.input.pressed.clear();
      acc -= STEP;
    }
    // Clear queues once per frame after all steps: screens read typed/pressed during first step;
    // to be safe, main clears in draw wrapper — here we clear after update loop if steps ran.
    const s2 = scr(); if (s2 && s2.draw) s2.draw(G, c);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
