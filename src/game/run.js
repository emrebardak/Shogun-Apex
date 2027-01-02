// A run as numbers: the borders of the road, points beside the rail, the clock and the sections. No graphics in here.
import { KERB } from '../rules/road.js'; import { SNOW } from '../drift/drift.js';
const { min, max, abs, sin, cos, exp, sqrt, hypot, atan2, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), wrap = a => atan2(sin(a), cos(a));

const w = s => s; // marks a text for the language test
export let RUNS = { upper: [w('Upper half'), 90, 3800], lower: [w('Lower half'), 3800, 7700], full: [w('Whole road'), 90, 7700], // name, start, finish
  'upper-back': [w('Upper half, reverse'), 3960, 7670], 'lower-back': [w('Lower half, reverse'), 60, 3960], 'full-back': [w('Whole road, reverse'), 60, 7670], free: [w('Free drive'), 76, Infinity] }; // -back: on the road turned round (src/rules/back.js), so these metres count from its other end at 7760
const DOWN = [[w('The pass'), 0], [w('The view'), 2600], [w('The hairpins'), 4900], [w('Down to Ikaho'), 5800]], UP = [[w('Up from Ikaho'), 0], [w('The hairpins'), 1960], [w('The view'), 2860], [w('The pass'), 5160]]; // name, where it begins
export let SECTIONS = DOWN; export const isBack = id => id.endsWith('-back'), sectionsOf = (back, road) => !road?.places ? back ? UP : DOWN : back ? road.places.map(([name], i, P) => [name, road.length - (P[i + 1]?.[1] ?? road.length)]).reverse() : road.places; // a place begins where it ended before
const both = o => ({ ...o, ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k + '-back', v])) }), laps = (a, L) => [[w('Lap 1'), 0], [w('Lap 2'), a + L], [w('Lap 3'), a + 2 * L]];
// Before a run: which way the road goes now
export function head(road, back) { if (road.city) return; road.turn(back); if (road.loop) { SECTIONS = laps(road.start, road.length); RUNS.free[1] = road.start - 2.6; } else SECTIONS = sectionsOf(back, road); if (road.places) RUNS.free[1] = back ? road.length - road.finish : road.road.start; }
// The circuit has its own runs. The page is loaded again for another map, so this is called once at the start. The line of start and finish is at road.start; the sections are laps
export function choose(road) {
  if (road.city) { RUNS = { free: [w('Free drive'), 0, Infinity] }; SECTIONS = road.starts.map(([name, at], i) => [name, i, at]); GOALS = {}; return; } /* the city: nothing but driving. Its sections are the places to start at */
  if (road.places) { RUNS = { free: [w('Free drive'), road.start, Infinity] }; SECTIONS = road.places; GOALS = {}; return; } /* the coast: free drive first, runs with a clock later */
  if (!road.loop) return; const a = road.start, L = road.length; RUNS = { lap: [w('One lap'), a - 2.6, a + L], three: [w('Three laps'), a - 2.6, a + 3 * L], 'lap-back': [w('One lap, reverse'), L - a - 2.6, 2 * L - a], 'three-back': [w('Three laps, reverse'), L - a - 2.6, 4 * L - a], free: [w('Practice'), a - 2.6, Infinity] }; SECTIONS = laps(a, L);
  // a robot that only follows the track needs 57 s for one lap from standing; one that drifts every bend gets 9,000 to 27,000 points in three (section 7 of docs/DRIFT-SCORE-PLAN.md)
  GOALS = both({ lap: [2000, 4000, 8000], three: [6500, 13000, 22000] }); COLD = both({ lap: [1500, 3000, 5500], three: [4500, 9000, 16500] }); CLOCK = [{ lap: [-56, -51, -47.5], three: [-162, -149, -139] }, { lap: [-73, -67, -62.5], three: [-212, -197, -184] }].map(both); } // COLD: on snow. One lap is a third of three: the robot that drifts gets 3,000 to 9,000 points in it
export const lapAt = (road, s) => Math.max(0, Math.floor((s - road.start) / road.length));
export const sectionAt = s => SECTIONS.findLastIndex(([, from]) => s >= from);

const PARKED = { s0: 39, s1: 54, d0: 6.9, d1: 11.6 }, DEEP = 31; // the row of parked cars, and where the benches and machines begin
// The nearest allowed place for a car that needs m metres to each side
export function allowed(road, s, d, m) {
  if (road.back) { const q = allowed(road.road, road.length - s, -d, m); return { s: road.length - q.s, d: -q.d }; } // what stands beside the road is known from its own start
  let q = road.hold(s, d, m) || { s, d }; if (road.loop) { for (let twice = 0; twice < 2; twice++) /* a corner between two of them */ for (const [s0, s1, d0, d1] of road.park.solid) q = push(q, road.local(q.s), { s0, s1, d0, d1 }, m); return road.hold(q.s, q.d, m) || q; } q = { s: clamp(q.s, 6 + m, road.length - 8 - m), d: min(q.d, DEEP - m) };
  return push(q, q.s, PARKED, m);
}
function push(q, s, P, m) { // out of something solid, the shortest way
  const out = [[s - (P.s0 - m), -1, 0], [P.s1 + m - s, 1, 0], [q.d - (P.d0 - m), 0, -1], [P.d1 + m - q.d, 0, 1]]; // how deep it stands in it, from each side
  if (out.every(o => o[0] > 0)) { const [deep, a, b] = out.reduce((x, y) => y[0] < x[0] ? y : x); q = { s: q.s + a * deep, d: q.d + b * deep }; }
  return q;
}

// The car stands in something solid: moves it out by dx dz, takes speed for the hit and turns it along the wall. Returns how fast it hit, m/s, or 0 for a light touch
function strike(c, dx, dz, soft, dt) {
  const l = hypot(dx, dz), nx = dx / l, nz = dz / l, vx = sin(c.h) * c.v, vz = cos(c.h) * c.v, into = -(vx * nx + vz * nz), hurt = into * soft; let hard = 0; c.x += dx; c.z += dz;
  if (into > 0) {
    if (!c.touch && hurt > 1.2) { hard = hurt; c.hit = min(1, hurt / 12); c.v *= 1 - 0.5 * c.hit; if (hurt > HARD) c.side = c.goal = 0; }
    const turn = wrap(atan2(vx + nx * into, vz + nz * into) + (c.v < 0 ? PI : 0) - c.h) * (1 - exp(-14 * dt)); c.h += turn; if (!c.spun) c.b = wrap(c.b - turn); c.a = c.h + c.b; // it slides on along the border, the nose follows later
  }
  c.v -= Math.sign(c.v) * min(abs(c.v), (c.snow ? 5 : 3) * dt); c.touch = 0.4; c.wall = nz * sin(c.a) > nx * cos(c.a) ? 1 : -1; /* the wall is on its left: 1 */ return hard;
}

// Both below also tell c.tail for the new points (src/drift/points.js): metres between the rear and the wall or kerb, and 9 when the rear does not point there
// The same as border, for the city: many streets instead of one road (src/rules/city.js)
export function walls(c, city, dt) {
  c.hit = max(0, c.hit - 2 * dt); c.touch = max(0, (c.touch || 0) - dt); c.gap = 9; let hard = 0; const q = city.hold(c.x, c.z, 2.17, c.y), l = q ? hypot(q[0] - c.x, q[1] - c.z) : 0; // 2.17: when it stands across
  if (l > 1e-6) { const m = 0.92 + 1.25 * abs(sin(c.a) * (q[0] - c.x) + cos(c.a) * (q[1] - c.z)) / l, p = city.hold(c.x, c.z, m, c.y); if (p && hypot(p[0] - c.x, p[1] - c.z) > 1e-4) hard = strike(c, p[0] - c.x, p[1] - c.z, 1, dt); c.gap = max(0, city.wall(c.x, c.z, c.y)[0] - m); }
  const [far, foot] = city.wall(c.x, c.z, c.y), nose = foot ? (sin(c.a) * (foot[0] - c.x) + cos(c.a) * (foot[1] - c.z)) / max(far, 1e-6) : 0; c.tail = nose < 0 ? max(0, far - 0.92 + 1.25 * nose) : 9;
  const on = c.left || 0; c.y = city.height(c.x + sin(c.h) * c.v * on, c.z + cos(c.h) * c.v * on, c.y); // the height of the place where the car is drawn, a little ahead of its last step: otherwise it shakes on a ramp
  return hard;
}

// After every step of the car: find its place on the road and keep it inside. A light touch costs little speed, a hard hit up to half. Returns how fast it hit, m/s
export function border(c, road, dt) {
  const soft = c.snow || road.loop ? 0.6 : 1; // a bank of snow lies in front of the rail, or tyres: a hit does less, but snow holds the car back
  c.hit = max(0, c.hit - 2 * dt); c.touch = max(0, (c.touch || 0) - dt);
  let at = road.find(c.x, c.z, c.s), hard = 0; const t = road.dir(at.s), lie = abs(sin(c.a) * t[1] - cos(c.a) * t[0]), m = 0.92 + 1.25 * lie, q = allowed(road, at.s, at.d, m);
  if (hypot(q.s - at.s, q.d - at.d) > 1e-4) {
    const ds = q.s - at.s, dd = q.d - at.d, dx = t[0] * ds + t[1] * dd, dz = t[1] * ds - t[0] * dd; /* from the road's own directions: road.point() rounds a little differently, and for a light touch that difference would be the larger part */ hard = strike(c, dx, dz, soft, dt); at = q;
  }
  c.s = at.s; c.d = at.d; c.y = road.height(at.s, at.d); const [ps, pd] = road.back ? [road.length - at.s, -at.d] : [at.s, at.d]; c.gap = pd > 0 && ps > road.park.s0 && ps < road.park.s1 && !road.loop ? 9 : road.trackAt(at.s) - abs(at.d) - m;
  if (road.loop) { c.gap += KERB; c.grass = road.paved(at.s, at.d) ? 0 : clamp((abs(at.d) - road.trackAt(at.s) - KERB) / 1.2, 0, 1); if (c.grass) c.v -= Math.sign(c.v) * min(max(0, abs(c.v) - 6), c.grass * 7 * dt); if (c.gap < -1.3) c.gap = 9; } c.kerb = !!road.loop; c.tail = (sin(c.a) * t[1] - cos(c.a) * t[0]) * at.d < 0 ? max(0, c.gap) : 9; // on a circuit the kerb is the rail that counts for points; beyond it lies grass, which slows down to walking pace, never to a stop
  return hard;
}
export const HARD = 5; // m/s into the border that takes the drift away

// The clock: starts when the car moves, and keeps a time for each section
export const newRun = id => ({ id, from: RUNS[id][1], to: RUNS[id][2], time: 0, on: false, done: false, at: sectionAt(RUNS[id][1]), since: 0, splits: {} });
export function runRun(r, c, dt, road) { // returns the name of a section that was just finished, or ''
  if (r.id === 'free' && road?.loop) { // practice: every lap gets a time, and the clock starts again
    if (!r.on && abs(c.v) > 0.5) r.on = true; if (r.on) r.time += dt; if (lapAt(road, c.s) <= r.at) return ''; r.splits[r.at++] = r.time; r.time = 0; return w('Lap'); }
  if (r.done || r.id === 'free') return ''; if (!r.on && abs(c.v) > 0.5) r.on = true; if (!r.on) return ''; r.time += dt;
  const next = SECTIONS[r.at + 1]?.[1] ?? Infinity; if (c.s < min(next, r.to)) return ''; const name = SECTIONS[r.at][0]; r.splits[r.at] = r.time - r.since; r.since = r.time; r.at++; r.done = c.s >= r.to; return name;
}

// What is saved for each run and car. old may be anything that was found in the browser
export function better(old, r, total) {
  const ok = v => Number.isFinite(v) && v > 0, o = old && typeof old === 'object' ? old : {}, s = o.splits && typeof o.splits === 'object' ? o.splits : {}, time = !(ok(o.time) && o.time <= r.time), score = total > (ok(o.score) ? o.score : 0);
  const medal = [0, 1, 2].includes(o.medal) && { medal: o.medal }, was = ok(o.was) && { was: o.was }; // from before the new points, see renew
  return { time, score, best: { ...medal, ...was, time: time ? r.time : o.time, score: score ? total : ok(o.score) ? o.score : 0, splits: Object.fromEntries(Object.entries(r.splits).map(([k, v]) => [k, ok(s[k]) ? min(s[k], v) : v]).concat(Object.entries(s).filter(([k, v]) => !(k in r.splits) && ok(v)))) } };
}

// Medals, for the points of a finished run. What the robots get stands in section 7 of docs/DRIFT-SCORE-PLAN.md. The BRZ type slides less
export const MEDALS = [w('Bronze'), w('Silver'), w('Gold')]; export let GOALS = { upper: [7000, 14000, 22500], lower: [6000, 12000, 18000], full: [14000, 28000, 45000], 'upper-back': [5000, 10000, 16000], 'lower-back': [6000, 12000, 18000], 'full-back': [11500, 23000, 37000] }, COLD = null; // uphill the robots get 60 % of the points on the upper half and 80 % on the whole road, in the same time
// The grip tune is for the clock on every run, dry and on snow. A robot that uses 60 % of the grip gets silver, with 75 % gold (tests/run.test.mjs, tests/ring.test.mjs)
export let CLOCK = [{ upper: [-166, -153, -144], lower: [-182, -168, -158], full: [-346, -320, -300] }, { upper: [-218, -202, -190], lower: [-240, -223, -210], full: [-456, -423, -397] }].map(both);
// A run with the drift tune that is as fast as bronze for the clock gets more points (swift in src/drift/points.js). s, or NaN when the run has no clock
export const limitOf = (id, snow = false) => -CLOCK[+snow][id]?.[0];
// For the clock less is better, so those goals and what a time is worth are seconds below zero
export const worth = (time, score, race = false) => !race ? score : time > 0 ? -time : NaN;
// On snow the slides are longer: the robot gets 1.5 to 2 times the points there
export const goalsOf = (id, kind, snow = false, race = false) => race ? CLOCK[+snow][id] || [] : ((snow && COLD || GOALS)[id] || []).map(v => (kind === 'brz' ? v * 0.8 : v) * (snow && !COLD ? 1.7 : 1)), medalOf = (id, kind, score, snow, race) => goalsOf(id, kind, snow, race).findLastIndex(v => score >= v); // -1: none

// Keeps the car in its lane by itself: after the finish, and as the driver in the tests. top: m/s
export function follow(c, road, top = 30, race = null) { // race: how it uses the grip tune, m/s2 to the side and for braking
  const p = road.point(min(road.end, c.s + 5 + abs(c.v) * 0.5)), steer = clamp(wrap(atan2(p[0] - c.x, p[2] - c.z) - c.h) * (race ? 4 : 2.4), race ? -1 : -0.68, race ? 1 : 0.68); let v = top; const g = c.snow ? SNOW.snowGrip / 100 : 1, b = c.snow ? SNOW.snowStop / 100 : 1; // below 0.7: never starts a drift
  for (let a = 0; a < (race ? 160 : 70); a += 4) v = min(v, sqrt((race?.side ?? 6.5 * g) / max(1e-4, abs(road.bendAt(min(road.end, c.s + a)))) + 2 * (race?.stop ?? 6 * b) * a)); return { gas: +(c.v < v), brake: +(c.v > v + 1), steer, hand: false };
}

// The points count in a new way since 2027-01-01, so an old best cannot be compared. The medal it was worth stays, its points start again at zero. old: what was saved for a run with the drift tune
const OLD = { upper: [8000, 16000, 26000], lower: [8000, 16000, 26000], full: [17000, 34000, 54000], lap: [2500, 5000, 8500], three: [8000, 16000, 26000] }, OLDSNOW = { lap: [2000, 4000, 6500], three: [6000, 12000, 20000] };
export function renew(old, id, snow) {
  if (!old || typeof old !== 'object' || !(old.score > 0)) return null; const goals = snow && OLDSNOW[id] || (OLD[id] || []).map(v => v * (snow ? 1.7 : 1)), medal = goals.findLastIndex(v => old.score >= v);
  return { ...old, score: 0, was: old.score, ...(medal >= 0 && { medal }) };
}
