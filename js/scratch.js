/* A hand on a record. The groove is resampled from the platter's actual
   motion, forwards or backwards, so any side can be scratched. Positions
   are in seconds at 33⅓. The motor and the needle are run by audio.js. */
(() => {
  'use strict';
  const GRIP = 95, TORQUE = .1, TOP = 14, LEAD_IN = -.45;
  let dust;
  // Dust sits in one place on the record. Quiet passages still answer the hand.
  function surface() {
    if (dust) return dust;
    dust = new Float32Array(43200);
    let seed = 331, last = 0;
    for (let i = 0; i < dust.length; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      last += (seed / 0x40000000 - 1 - last) * .42;
      dust[i] = last;
    }
    return dust;
  }
  const grab = (pos, turn, speed = 1) => ({pos, turn, speed, aim: turn, want: turn, held: true, level: speed ? 1 : 0});
  // Fill the next stretch of sound and advance the platter by the same amount.
  function stroke(h, side, out, rate) {
    const n = out[0].length, dt = 1 / rate, step = (h.want - h.aim) / n;
    const size = side.data[0].length, grit = surface();
    for (let i = 0; i < n; i++) {
      if (h.held) {
        h.aim += step;
        h.speed += (GRIP * GRIP * (h.aim - h.turn) - 2 * GRIP * h.speed) * dt;
        h.speed = Math.max(-TOP, Math.min(TOP, h.speed));
      } else h.speed += (1 - h.speed) * dt / TORQUE;
      const move = h.speed * dt, pace = Math.abs(h.speed);
      h.turn += move;
      h.pos = Math.max(LEAD_IN, h.pos + move);
      h.level = Math.min(1, h.level + dt / .004);
      // A cartridge follows velocity. A resting record is silent.
      const loud = h.level * Math.min(1.15, pace ** .7);
      // Average the grooves passed at speed to keep the highs from folding over.
      const taps = Math.max(1, Math.min(6, Math.ceil(pace)));
      const drag = .045 * Math.min(1, Math.abs(h.speed - 1)) * loud;
      const g = (((h.turn % 1.8) + 1.8) % 1.8) * 24000, k = Math.floor(g);
      const scrape = drag && drag * (grit[k % 43200] * (1 - g + k) + grit[(k + 1) % 43200] * (g - k));
      for (let c = 0; c < out.length; c++) {
        const groove = side.data[c % side.data.length];
        let sum = 0;
        for (let j = 0; j < taps; j++) {
          const at = (h.pos - move * j / taps) * side.rate;
          if (at < 0) continue;
          const a = Math.floor(at), f = at - a;
          sum += groove[a % size] * (1 - f) + groove[(a + 1) % size] * f;
        }
        out[c][i] = sum / taps * loud + scrape;
      }
    }
    h.aim = h.held ? h.want : h.turn;
    return h;
  }
  // Up to speed and past the lead-in, the ordinary looped side can take over.
  const settled = h => !h.held && h.pos >= 0 && Math.abs(h.speed - 1) < .003;
  // Convert a pointer move around the spindle to record time. Near the
  // center, a small slip shouldn't whip the whole side around.
  function sweep(x0, y0, x1, y1, radius) {
    const near = Math.min(Math.hypot(x0, y0), Math.hypot(x1, y1));
    const angle = Math.atan2(x0 * y1 - y0 * x1, x0 * x1 + y0 * y1);
    return angle * .9 / Math.PI * Math.min(1, near / (.3 * radius));
  }
  window.Scratch = {grab, stroke, settled, sweep};
})();
