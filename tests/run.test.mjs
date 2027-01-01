// The run on the real road: the car never leaves it, every run can be finished, points and bests follow the plan.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { makeRoad } from '../src/rules/road.js'; import { newDrift, runDrift, tuned } from '../src/drift/drift.js'; import { CAR } from '../src/drift/cars.js'; import { newScore, runScore } from '../src/drift/points.js';
import { RUNS, HARD, allowed, border, newRun, runRun, better, renew, follow, medalOf, worth } from '../src/game/run.js';
import { turned } from '../src/ui/map.js';
const json = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url))), road = makeRoad(json('road.json'), json('heights.json'));
const put = (s, d = 0, turn = 0, v = 0, kind = 'ae86') => { const p = road.point(s, d), t = road.dir(s), c = newDrift(p[0], p[2], Math.atan2(t[0], t[1]) + turn, v, kind); c.s = s; c.d = d; return c; };
const inside = c => { assert.ok([c.x, c.y, c.z, c.a, c.h, c.b, c.v].every(Number.isFinite), 'broken number'); const q = allowed(road, c.s, c.d, 0.9); assert.ok(Math.hypot(q.s - c.s, q.d - c.d) < 0.05, `outside at ${c.s.toFixed(1)}, ${c.d.toFixed(2)}`); };

test('random keys for ten minutes: always on the road, never a broken number, and it can always drive on', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const kind in CAR) for (const s of [45, 760, 2650, 5050, 5360, 7280, 7690]) { let c = put(s, 0, 0, 0, kind), k = {}; for (let i = 0; i < 1100; i++) { if (i % 14 === 0) k = { gas: +(rnd() < 0.8), brake: +(rnd() < 0.12), steer: [-1, 0, 1][rnd() * 3 | 0], hand: rnd() < 0.15 }; runDrift(c, k, 1 / 60); border(c, road, 1 / 60); inside(c); }
    const from = c.s; c = put(from, 0, 0, 0, kind); for (let i = 0; i < 300; i++) { runDrift(c, follow(c, road, 15), 1 / 60); border(c, road, 1 / 60); } assert.ok(c.s > from + 20 || from > 7650, `stuck at ${from}`); }
});
test('a simple driver finishes every run with every car, with a time for each section', () => {
  for (const [kind, id] of [['ae86', 'upper'], ['ae86', 'lower'], ...Object.keys(CAR).map(k => [k, 'full'])]) { const r = newRun(id), c = put(r.from, 0, 0, 0, kind); let hits = 0, t = 0; while (!r.done && t < 900) { runDrift(c, follow(c, road), 1 / 60); hits += border(c, road, 1 / 60) > HARD; runRun(r, c, 1 / 60); t += 1 / 60; }
    assert.ok(r.done, `${id} not finished, at ${c.s}`); assert.equal(hits, 0, 'the driver hit something'); assert.equal(Object.keys(r.splits).length, { upper: 2, lower: 3, full: 4 }[id]); assert.ok(Math.abs(Object.values(r.splits).reduce((a, b) => a + b) - r.time) < 0.05); console.log(kind, id, r.time.toFixed(0), 's'); }
});
test('the clock waits until the car moves, and free drive has none', () => {
  const r = newRun('upper'), c = put(90); runRun(r, c, 5); assert.equal(r.time, 0); c.v = 5; runRun(r, c, 1); assert.equal(r.time, 1); const f = newRun('free'); runRun(f, c, 1); assert.equal(f.time, 0);
});
test('a light touch costs little speed, a hard hit about half, both slide on along the border', () => {
  const hit = turn => { const c = put(2130, 0, turn, 22); /* the straightest part */ let hard = 0, after = 22; for (let i = 0; i < 90; i++) { runDrift(c, { gas: 0, brake: 0, steer: 0, hand: false }, 1 / 60); const h = border(c, road, 1 / 60); if (h > hard) { hard = h; after = c.v; } inside(c); } return [hard, after]; };
  const [a, fast] = hit(0.12), [b, slow] = hit(1.2); assert.ok(a < HARD && fast > 16, `light ${a} ${fast}`); assert.ok(b > HARD && slow > 9 && slow < 13, `hard ${b} ${slow}`);
});
test('a brush along the rail in every bend is never a crash', () => {
  for (let s = 100; s < 7690; s += 7) for (const side of [1, -1]) { const h = road.halfAt(s) - 0.92, c = put(s, side * (h - 0.02), side * 0.05, 24); let hard = 0; for (let i = 0; i < 4; i++) { runDrift(c, { gas: 1, brake: 0, steer: 0, hand: false }, 1 / 60); hard = Math.max(hard, border(c, road, 1 / 60)); } assert.ok(hard < HARD, `${hard} at ${s}, ${side}`); }
});
test('the row of parked cars is solid', () => { for (const [s, d] of [[46, 9], [40, 7.5], [53, 11]]) { const q = allowed(road, s, d, 1); assert.ok(q.s <= 38 || q.s >= 55 || q.d <= 5.9 || q.d >= 12.6, `${q.s} ${q.d}`); } assert.deepEqual(allowed(road, 46, 20, 1), { s: 46, d: 20 }); });
test('bests from before the new points: the medal and the time stay, the points start again, and no medal pays twice', () => {
  const old = { time: 200, score: 16500, splits: { 0: 90 } }, b = renew(old, 'upper', false); assert.deepEqual(b, { time: 200, score: 0, was: 16500, medal: 1, splits: { 0: 90 } }); assert.equal(renew(old, 'upper', true).medal, 0, 'snow asked for 1.7 times as much'); assert.equal(renew(old, 'lap', true).medal, 2); assert.ok(!('medal' in renew({ time: 200, score: 7500 }, 'upper', false)), 'the lower new goals give nothing for old points');
  const next = better(b, { time: 210, splits: {} }, 900).best; assert.equal(next.medal, 1); assert.equal(next.was, 16500); assert.equal(next.score, 900); assert.equal(next.time, 200); assert.ok(!('medal' in better({ medal: 7, was: 'x' }, { time: 1, splits: {} }, 5).best)); for (const bad of [null, 5, 'x', {}, { score: 'a' }, { score: NaN }, { time: 9 }]) assert.equal(renew(bad, 'upper', false), null);
});
test('bests: only better values replace old ones, broken saved data is ignored', () => {
  const r = { time: 100, splits: { 0: 60, 1: 40 } }; for (const bad of [null, 5, 'x', {}, { time: 'a', splits: 3 }, { time: -1, score: NaN }]) { const b = better(bad, r, 900); assert.ok(b.time && b.score && b.best.time === 100 && b.best.score === 900); }
  const b = better({ time: 90, score: 2000, splits: { 0: 65, 1: 25 } }, r, 900); assert.ok(!b.time && !b.score); assert.deepEqual(b.best, { time: 90, score: 2000, splits: { 0: 60, 1: 25 } }); assert.equal(RUNS.full[2], 7700);
});
test('medals: a robot that drifts every bend wins silver or more, one that only follows the road wins none', () => {
  assert.equal(medalOf('upper', 'ae86', 6999), -1); assert.equal(medalOf('upper', 'ae86', 14000), 1); assert.equal(medalOf('lower', 'ae86', 12000), 1); assert.equal(medalOf('full', 'r34', 45000), 2); assert.equal(medalOf('free', 'r34', 1e6), -1); assert.equal(medalOf('lower', 'brz', 14400), 2); assert.equal(medalOf('upper', 'ae86', undefined), -1);
  const TOP = 35 * Math.PI / 180, go = (kind, drifts) => { const r = newRun('upper'), c = put(r.from, 0, 0, 0, kind), p = newScore(); for (let i = 0; i < 60 * 400 && !r.done; i++) { let k = follow(c, road, 26); if (drifts) { const v = Math.max(c.v, 1), q = road.point(c.s + 5 + v * 0.55, 0), rate = Math.atan2(Math.sin(Math.atan2(q[0] - c.x, q[2] - c.z) - c.h), Math.cos(Math.atan2(q[0] - c.x, q[2] - c.z) - c.h)) * 2.2; let bend = 0; for (let a = 4; a < 8 + v * 0.8; a += 4) { const b = road.bendAt(c.s + a); if (Math.abs(b) > Math.abs(bend)) bend = b; }
      if (c.side) { const need = rate * (v * v + 9) / (9.5 * v) * c.side, want = TOP * (1 - Math.sqrt(1 - Math.max(0, Math.min(0.97, need)))), g = c.goal * c.side; k = { gas: 1, brake: +(c.v > 24), hand: false, steer: need < -0.25 || g > want + 0.06 ? -c.side : g < want - 0.05 ? c.side : 0 }; } else if (Math.abs(bend) > 0.012 && c.v > 11 && rate * bend > 0) k = { gas: 1, brake: 0, steer: Math.sign(bend), hand: Math.abs(bend) > 0.02 }; }
    runDrift(c, k, 1 / 60); runScore(p, c, 1 / 60, border(c, road, 1 / 60), c.s); runRun(r, c, 1 / 60); } assert.ok(r.done); return p.total; };
  for (const kind of ['ae86', 'rx7']) { const much = go(kind, true), none = go(kind, false); console.log(kind, 'robot', much, 'calm', none); assert.ok(medalOf('upper', kind, much) >= 1, `${much}`); assert.equal(medalOf('upper', kind, none), -1, `${none}`); }
});
test('the small map: ahead is up, and the left side of the road is on the left', () => {
  for (const s of [500, 3000, 5030, 6900]) { const t = road.dir(s), p = road.point(s, 0), [a, b, c, d] = turned(Math.atan2(t[0], t[1])), at = q => [a * (q[0] - p[0]) + c * (q[2] - p[2]), b * (q[0] - p[0]) + d * (q[2] - p[2])], left = at(road.point(s, 3)), ahead = at(road.point(s + 2, 0)); assert.ok(left[0] < -2.9 && Math.abs(left[1]) < 0.3, `${left}`); assert.ok(ahead[1] < -1.8, `${ahead}`); }
});
test('snow: the calm driver still finishes without a crash, a hit hurts less, medals ask for more', () => {
  const r = newRun('full'), c = put(r.from); c.snow = true; let hits = 0, t = 0; while (!r.done && t < 1200) { runDrift(c, follow(c, road), 1 / 60); hits += border(c, road, 1 / 60) > HARD; runRun(r, c, 1 / 60); t += 1 / 60; } assert.ok(r.done, `at ${c.s}`); assert.equal(hits, 0);
  const crash = snow => { const c = put(2130, 0, 1.2, 22); c.snow = snow; let hard = 0; for (let i = 0; i < 90; i++) { runDrift(c, { gas: 0, brake: 0, steer: 0, hand: false }, 1 / 60); hard = Math.max(hard, border(c, road, 1 / 60)); inside(c); } return hard; }; assert.ok(crash(true) < 0.7 * crash(false));
  assert.equal(medalOf('upper', 'ae86', 16000), 1); assert.equal(medalOf('upper', 'ae86', 16000, true), 0);
});
test('the grip tune: a robot on the clock finishes without a hard hit, dry and on snow, 60 % of the grip gives silver and 75 % gold; points count for nothing', () => {
  const go = (id, snow, use) => { const r = newRun(id), c = put(r.from), T = tuned('ae86', snow, true); Object.assign(c, { snow, race: true }); let hits = 0; for (let i = 0; i < 60 * 600 && !r.done; i++) { runDrift(c, follow(c, road, 75, { side: T.turn * use, stop: 9 * T.stop }), 1 / 60); hits += border(c, road, 1 / 60) > HARD; inside(c); runRun(r, c, 1 / 60); } assert.ok(r.done && !hits, `${id} ${c.s} ${hits}`); return medalOf(id, 'ae86', worth(r.time, 1e6, true), snow, true); };
  for (const id of ['upper', 'lower', 'full']) for (const snow of [false, true]) { assert.equal(go(id, snow, 0.6), 1, `${id} ${snow}`); assert.equal(go(id, snow, 0.75), 2, `${id} ${snow}`); assert.equal(medalOf(id, 'ae86', worth(900, 1e6, true), snow, true), -1); assert.equal(medalOf(id, 'ae86', worth(undefined, 1e6, true), snow, true), -1); }
  assert.equal(medalOf('upper', 'ae86', worth(900, 16000)), 1, 'the drift tune still wins with points'); assert.equal(medalOf('free', 'ae86', worth(10, 0, true), false, true), -1);
});
