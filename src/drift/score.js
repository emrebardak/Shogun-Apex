// The old drift points. Only the leaderboard (server/check.js) still counts with them, until step E of docs/DRIFT-SCORE-PLAN.md; the game counts with points.js. No graphics in here. Points near walls and losing them on a hit come with the real road. A spin loses the open chain
const { min, max, abs, floor } = Math, clamp = (v, a, b) => max(a, min(b, v));
export const LINK = 1.5; // s to start the next drift of a chain
const LEAST = 10, SLOWEST = 29, MOST = 5; // degrees, km/h, times

export const newScore = (best = 0) => ({ chain: 0, time: 0, times: 1, link: 0, total: 0, best, won: 0 }); // chain: open points, times: what they are multiplied by, won: the last chain that was banked or lost
export function runScore(p, c, dt) { // returns 1 at the moment a chain is banked, -1 when it is lost, else 0
  const deg = abs(c.b) * 57.2958, kmh = c.v * 3.6;
  const end = sum => { p.won = Math.round(p.chain) * p.times; p.total += sum * p.won; p.best = max(p.best, sum * p.won); p.chain = p.time = p.link = 0; p.times = 1; return sum || -1; };
  if (c.spun) return p.chain ? end(0) : 0;
  if (deg >= LEAST && kmh >= SLOWEST) {
    p.chain += 100 * clamp(kmh / 60, 0.5, 2) * (0.5 + 1.2 * clamp((deg - LEAST) / 40, 0, 1)) * dt; p.time += dt; p.times = min(MOST, 1 + floor(p.time / 2)); p.link = LINK; return 0; // full marks from 120 km/h and 50 degrees
  }
  return p.chain && (p.link -= dt) <= 0 ? end(1) : 0;
}
