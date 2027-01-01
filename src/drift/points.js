// The new drift points, as in section 2 of docs/DRIFT-SCORE-PLAN.md. No graphics, no sound and no map in here. The server checks results with the same file (server/check.js)
const { min, max, abs, sign, floor, round } = Math, clamp = (v, a, b) => max(a, min(b, v)), DEG = 57.2958;
export const SCORE = { // the city test page has a slider for each
  base: 100, slow: 29, least: 10, full: 120, wide: 50, // points each second, km/h and degrees where a drift begins, km/h and degrees that give the most
  rear: 2, kerb: 1.6, far: 1.5, close: 0.2, // times with the rear at the wall, at the kerb of the circuit, and between which metres it grows
  quick: 0.4, late: 0.2, bend: 5, most: 10, fall: 0.4, // the multiplier: gain each second up to bend and after it, its end, and how fast it falls off the line
  switch: 150, snap: 100, kiss: 100, flow: 50, again: 0.2, // extras, and how much less the same one is worth each time in one chain
  grown: 10, // degrees more within 0.35 s that make a snap. With full steering the slowest turning cars add about 12 (measured)
  pause: 6, turned: 15, fast: 80, every: 6, // s after any extra until the next one of any kind, degrees on both sides of a switch, km/h and s for flow
  swift: 0.1, // how much more all points of a run are worth when it was fast enough
  link: 1.5, rest: 1, light: 2.5, hard: 5, small: 100 }; // s to start the next drift, s without points after losing them, m/s into the wall: up to light a kiss, over hard all is lost. A chain below small does not count
const WITHIN = 0.35, OLD = 1, SHORT = 0.35, GONE = 0.15, PATIENCE = 3, AHEAD = 10; // s, and m along the road

// chain: open points, times: what they are multiplied by, won: the last chain that was banked or lost, coin: total with at most x5, for the coins of the free drive, near and edge: what the rear at the wall pays and on which side the wall is, left is 1, news: what happened, for the display and the sounds, which empty it
export const newScore = (best = 0) => ({ chain: 0, time: 0, times: 1, link: 0, total: 0, best, won: 0, coin: 0, news: [], near: 1, edge: 0, off: 0, rest: 0, way: -Infinity, idle: 0, pause: 0, touch: null, ...fresh() });
const fresh = () => ({ fell: false, raw: 1, step: 1, side: 0, flow: 0, had: {}, past: [] });
const tell = (p, what, points = 0, side = 0, why = '') => { p.news.push({ what, points, side, why }); if (p.news.length > 30) p.news.shift(); }; // nobody reads them on the server
const shown = p => { p.times = floor(p.raw * 10 + 1e-6) / 10; };
function extra(p, what, side) { if (p.pause > 1e-6) return; p.pause = SCORE.pause; p.flow = 0; const n = p.had[what] = (p.had[what] || 0) + 1, won = SCORE[what] * max(0.2, 1 - SCORE.again * (n - 1)); p.chain += won; tell(p, what, round(won), side); }
function end(p, safe, why) { // why it is lost: hit, spin or reset
  const sum = round(p.chain * p.times), low = round(p.chain * min(5, p.times)), counts = sum >= SCORE.small; if (counts) { p.won = sum; if (safe) { p.total += sum; p.coin += low; p.best = max(p.best, sum); } tell(p, safe ? 'bank' : 'lost', sum, 0, why); }
  p.chain = p.time = p.link = p.off = 0; Object.assign(p, fresh()); p.times = p.near = 1; return counts ? safe ? 1 : -1 : 0;
}
export const swift = (points, time, limit) => time <= limit ? round(points * SCORE.swift) : 0; // the points on top for a fast run. limit: limitOf in src/game/run.js, s
export const finish = p => p.chain ? end(p, true) : 0, drop = (p, why = 'reset') => { p.rest = SCORE.rest; p.touch = null; return p.chain ? end(p, false, why) : 0; }; // the finish line makes the open points safe, R loses them

// c: the car, with touch, wall, grass, tail and kerb from src/game/run.js. hard: how fast it hit, m/s. way: metres along the road, only in a run with a finish. Returns 1 when a chain is banked, -1 when it is lost, else 0
export function runScore(p, c, dt, hard = 0, way = null) {
  p.pause = max(0, p.pause - dt); p.rest = max(0, p.rest - dt);
  if (way !== null) { if (way > p.way + AHEAD) { p.way = way; p.idle = 0; } else p.idle += dt; } // no circles on the spot
  if (c.spun || hard > SCORE.hard) return drop(p, c.spun ? 'spin' : 'hit');
  const deg = abs(c.b) * DEG, kmh = c.v * 3.6, side = sign(c.b), grass = c.grass > 0.5, on = deg >= SCORE.least && kmh >= SCORE.slow && !p.rest && p.idle <= PATIENCE;
  if (hard > SCORE.light && p.chain) { p.raw = floor((1 + (p.times - 1) / 2) * 10 + 1e-6) / 10; p.step = floor(p.raw * 2) / 2; shown(p); tell(p, 'medium'); }

  // The wall: a short light touch is a kiss, a long one costs multiplier. A scraping car lets go of the wall for moments, so a touch is over only after a while
  const now = c.touch > 0.4 - 1e-9, t = p.touch; if (now) { if (!t) p.touch = { all: 0, long: 0, free: 0, hurt: hard > SCORE.light, kissed: false, side: c.wall || side }; else { t.all += dt; t.long = t.all; t.free = 0; t.hurt ||= hard > SCORE.light; } }
  else if (t) { t.all += dt; t.free += dt; if (t.free > GONE && !t.kissed && !t.hurt && t.long < SHORT && on) { t.kissed = true; if (p.chain) extra(p, 'kiss', t.side); } if (!(c.touch > 0)) p.touch = null; }
  const beside = p.touch && p.touch.free <= GONE, bad = p.chain > 0 && (grass || beside && p.touch.long >= SHORT);
  if (bad) { if (!p.fell && p.times > 1) { p.fell = true; tell(p, 'fall'); } p.off += dt; p.raw = max(1, p.raw - SCORE.fall * p.off * dt); p.step = min(p.step, floor(p.raw * 2) / 2); shown(p); } else { p.off = 0; if (p.fell) { p.fell = false; tell(p, 'back'); } }

  if (!on) { p.near = 1; p.past.length = 0; p.time = 0; return p.chain && (p.link -= dt) <= 0 ? end(p, true) : 0; }
  p.link = SCORE.link; if (grass) { p.near = 1; p.past.length = 0; return 0; } // beside the track nothing is won
  p.edge = -side; p.near = beside ? 1 : 1 + ((c.kerb ? SCORE.kerb : SCORE.rear) - 1) * clamp((SCORE.far - (c.tail ?? 9)) / (SCORE.far - SCORE.close), 0, 1);
  p.chain += SCORE.base * clamp(kmh / SCORE.full * 2, 0.5, 2) * (0.5 + 1.2 * clamp((deg - SCORE.least) / (SCORE.wide - SCORE.least), 0, 1)) * p.near * dt; p.time += dt;
  if (deg >= SCORE.turned && side !== p.side) { if (p.side) extra(p, 'switch', side); p.side = side; p.past.length = 0; }
  if (beside) p.past.length = 0; else if (p.time >= OLD) p.past.push([p.time, deg]); while (p.past[0]?.[0] < p.time - WITHIN - 1e-6) p.past.shift(); // the start of a drift is no snap, and the wall turning the car neither
  if (deg - p.past.reduce((m, q) => min(m, q[1]), deg) >= SCORE.grown) extra(p, 'snap', side);
  p.flow = kmh > SCORE.fast ? p.flow + dt : 0; if (p.flow >= SCORE.every - 1e-6) extra(p, 'flow', side);
  if (!bad) { p.raw = min(SCORE.most, p.raw + (p.raw < SCORE.bend - 1e-6 ? SCORE.quick : SCORE.late) * dt); shown(p); const half = floor(p.times * 2 + 1e-6) / 2; if (half > p.step) { p.step = half; tell(p, 'step', half); } }
  return 0;
}
