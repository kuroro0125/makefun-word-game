// timer.js — countdown timer helper.
export function createTimer(seconds) {
  return {
    total: seconds, left: seconds, done: false,
    get frac() { return this.total > 0 ? Math.max(0, this.left / this.total) : 0; },
    update(dt) { if (!this.done) { this.left -= dt; if (this.left <= 0) { this.left = 0; this.done = true; } } return this.done; },
  };
}
