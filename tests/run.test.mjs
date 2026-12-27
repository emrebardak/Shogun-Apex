// The run on the real road: the car never leaves it, every run can be finished, points and bests follow the plan.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { makeRoad } from '../src/rules/road.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { CAR } from '../src/drift/cars.js'; import { newScore } from '../src/drift/score.js';
import { RUNS, HARD, allowed, border, points, newRun, runRun, better, follow } from '../src/game/run.js';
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
test('points: more beside the rail, a hard hit loses only the open chain', () => {
  const c = { b: 0.6, v: 20, spun: 0, touch: 0, gap: 3 }, run = gap => { const p = newScore(); for (let i = 0; i < 60; i++) points(p, { ...c, gap }, 0, 1 / 60); return p; };
  const far = run(3).chain; assert.ok(Math.abs(run(0.8).chain / far - 1.5) < 1e-6); assert.ok(Math.abs(run(0.2).chain / far - 2) < 1e-6);
  const p = run(3); p.total = 500; assert.equal(points(p, c, HARD + 1, 1 / 60), -1); assert.equal(p.chain, 0); assert.equal(p.total, 500); const q = run(3); assert.equal(points(q, c, 2, 1 / 60), 0); assert.ok(q.chain > 0);
});
test('bests: only better values replace old ones, broken saved data is ignored', () => {
  const r = { time: 100, splits: { 0: 60, 1: 40 } }; for (const bad of [null, 5, 'x', {}, { time: 'a', splits: 3 }, { time: -1, score: NaN }]) { const b = better(bad, r, 900); assert.ok(b.time && b.score && b.best.time === 100 && b.best.score === 900); }
  const b = better({ time: 90, score: 2000, splits: { 0: 65, 1: 25 } }, r, 900); assert.ok(!b.time && !b.score); assert.deepEqual(b.best, { time: 90, score: 2000, splits: { 0: 60, 1: 25 } }); assert.equal(RUNS.full[2], 7700);
});
