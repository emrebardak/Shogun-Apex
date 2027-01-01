// Could this result be true? The game runs in the player's browser, so nobody can know for sure. But a result needs its whole run, and that run has to follow the road, at a speed a car can have, and slide enough for its points.
import { unpackRun, N } from '../src/game/pack.js'; import { SCORE, runScore, newScore, finish } from '../src/drift/points.js'; import { CAR } from '../src/drift/cars.js'; import { boardOf, oldBoardOf, NAME, tidy, RULES } from '../src/rules/board.js'; import { RUNS, ROADS } from './roads.js'; import { daily, accepted } from '../src/rules/daily.js'; import { rude, contact } from './words.js';
const { abs, hypot, atan2, sin, cos, floor, min, max } = Math, FAST = 95, WIDE = 48, own = Object.hasOwn; // FAST: m/s, no car reaches it. WIDE: m from the middle of the road, with the parking areas
export const BOARDS = new Set(Object.keys(RUNS).flatMap(r => [0, 1].flatMap(s => [0, 1].map(g => boardOf(r, s, g)))));
export const OLD = new Set(Object.keys(RUNS).flatMap(r => [0, 1].map(s => oldBoardOf(r, s))));
export const named = v => { const name = tidy(v); return NAME.test(name) && !rude(name) && !contact(name) ? name : null; };

export function check(q, now = Date.now()) { // the row to save, or a text: why not. q.day: it was also the run of that day
  if (!q || typeof q !== 'object' || typeof q.run !== 'string' || !own(RUNS, q.run) || typeof q.kind !== 'string') return 'result'; const car = q.kind.replace(/\+$/, ''); if (!own(CAR, car) || CAR[car].out) return 'result'; // ae86+ is the car with power parts. Both kinds stand on the same list
  const race = q.race === true; if (!race && q.rules !== RULES) return 'result'; /* a page that was open since before the new points */ const snow = q.snow === true, name = named(q.name); if (!name) return 'name'; if (typeof q.ghost !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(q.ghost)) return 'result';
  if (q.day !== undefined) { if (typeof q.day !== 'string' || !accepted(q.day, now)) return 'result'; const D = daily(q.day); if (D.run !== q.run || D.kind !== q.kind || D.snow !== snow || race) return 'result'; }
  const run = unpackRun(q.ghost), R = RUNS[q.run], road = ROADS[R.road]; if (!run) return 'result'; const { f, time, n } = run, dt = time / (n - 1), at = (i, k) => f[1 + i * N + k];
  if (abs(at(0, 2) - R.from) > 12 || abs(at(n - 1, 2) - R.to) > 12) return 'result'; // k: 0 x, 1 z, 2 metres along the road, 3 where the nose points, 5 speed
  let way = 0, jumps = 0;
  // The most points this run can give. Walls, hits and grass are not in it, so everything unknown counts for the player: the rear is always at the wall, the best extra comes whenever one is allowed, nothing is ever lost, and a chain holds a little longer than in the game, because ten moments a second do not show exactly when a slide ends
  const score = newScore(), c = { b: 0, v: 0, spun: 0, touch: 0, grass: 0, tail: 0, kerb: road.loop }, EXTRA = max(SCORE.switch, SCORE.snap, SCORE.kiss, SCORE.flow); let wait = 0; score.pause = Infinity; /* its own extras are off */ const slide = a => { const b = abs(atan2(sin(a), cos(a))); return b < 2.4 ? b : 0; };
  for (let i = 0; i < n; i++) {
    const x = at(i, 0), z = at(i, 1), s = at(i, 2), v = at(i, 5), m = road.line.length, u = s / road.step, k = floor(u), g = u - k, p = road.line[road.loop ? (k % m + m) % m : max(0, min(m - 1, k))], o = road.line[road.loop ? ((k + 1) % m + m) % m : max(0, min(m - 1, k + 1))];
    if (abs(v) > FAST || hypot(x - p[0] - (o[0] - p[0]) * g, z - p[1] - (o[1] - p[1]) * g) > WIDE) return 'result'; if (!i) continue;
    const dx = x - at(i - 1, 0), dz = z - at(i - 1, 1), far = hypot(dx, dz), ds = s - at(i - 1, 2); if (far > FAST * dt + 0.5) { if (far > WIDE || abs(ds) > FAST * dt + 5) return 'result'; jumps++; finish(score); continue; } // R puts the car back on the road
    way += far; if (race) continue; const to = atan2(dx, dz); c.b = far > 0.3 ? max(slide(at(i - 1, 3) - to), slide(at(i, 3) - to)) : 0; if (c.b) c.b += 0.03; c.v = far / dt * 1.03; runScore(score, c, dt, 0, s);
    wait -= dt; if (score.chain) { if (score.link < SCORE.link) score.link += dt / 4; if (wait <= 1e-6) { score.chain += EXTRA; wait = SCORE.pause; } }
  }
  if (jumps > 100 || way < (R.to - R.from) * 0.75) return 'result'; finish(score);
  const points = race ? 0 : q.score; if (!race && !(Number.isInteger(points) && points >= 0 && points <= score.total * 1.05 + 400)) return 'result'; if (!race && !points) return 'result'; // and a little for the coarse steps
  return { board: boardOf(q.run, snow, race), name, kind: q.kind, time: Math.round(time * 1000) / 1000, score: points, value: race ? -time : points, ghost: q.ghost, most: score.total, day: q.day };
}
