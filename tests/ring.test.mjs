// The circuit: the loop closes, no place on it is ever lost, and laps, grass and medals work.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { makeRoad, KERB } from '../src/rules/road.js'; import { makeLand } from '../src/world/land.js'; import { unpack } from '../src/world/places.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { newScore } from '../src/drift/score.js'; import { CAR } from '../src/drift/cars.js';
import { RUNS, SECTIONS, choose, HARD, border, points, newRun, runRun, follow, medalOf, worth, lapAt } from '../src/game/run.js';
const json = f => JSON.parse(fs.readFileSync(new URL('../data/circuit/' + f, import.meta.url))), R = makeRoad(json('road.json'), json('heights.json')), L = R.length, land = makeLand(R, json('land.json')); choose(R);
const put = (s, d = 0, turn = 0, v = 0, kind = 'ae86') => { const p = R.point(s, d), t = R.dir(s), c = newDrift(p[0], p[2], Math.atan2(t[0], t[1]) + turn, v, kind); c.s = s; c.d = d; return c; }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), KINDS = Object.keys(CAR).filter(k => !CAR[k].out);

test('the loop closes: no step where the line meets itself, and a lap later is the same place', () => {
  assert.ok(Math.abs(L - 1027) < 0.5); assert.equal(R.start, 50, 'START in street.js draws the grid for 50'); for (let i = 0; i < R.N; i++) { const j = (i + 1) % R.N; assert.ok(Math.abs(Math.hypot(R.x[j] - R.x[i], R.z[j] - R.z[i]) - R.step) < 0.1, `step ${i}`); assert.ok(Math.abs(R.y[j] - R.y[i]) < 0.1 && Math.abs(R.bend[j] - R.bend[i]) < 0.03, `jump ${i}`); assert.ok(Math.abs(R.bend[i]) * R.half[i] < 0.92, `edges cross ${i}`); }
  for (const s of [0, 3.3, 500, L - 0.5]) for (const k of [-1, 1, 2]) R.point(s, 3).forEach((v, q) => assert.ok(Math.abs(v - R.point(s + k * L, 3)[q]) < 1e-6));
});
test('walking along both edges for two laps, the place never jumps', () => {
  for (const e of [-1, 0, 1]) { let near = -20; for (let s = -20; s < L * 2; s += 0.5) { const d = e * (R.halfAt(s) - 0.92), p = R.point(s, d), f = R.find(p[0], p[2], near); assert.ok(Math.abs(f.s - s) < 3 && Math.abs(f.d - d) < 0.5, `lost at ${s} ${d}: ${f.s} ${f.d}`); near = f.s; } }
});
test('random keys: always inside the barrier, never a broken number', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (const kind of KINDS) for (const s of [40, 200, 520, 860, 940]) { const c = put(s, 0, 0, 0, kind); let k = {}; for (let i = 0; i < 1500; i++) { if (i % 14 === 0) k = { gas: +(rnd() < 0.8), brake: +(rnd() < 0.12), steer: [-1, 0, 1][rnd() * 3 | 0], hand: rnd() < 0.15 }; runDrift(c, k, 1 / 60); border(c, R, 1 / 60); assert.ok([c.x, c.z, c.v, c.a].every(Number.isFinite) && Math.abs(c.d) <= R.halfAt(c.s) - 0.9, `outside at ${c.s} ${c.d}`); } }
});
test('grass slows the car down but never holds it; the kerb is still road', () => {
  const roll = d => { const c = put(700, d, 0, 25); for (let i = 0; i < 60; i++) { runDrift(c, { gas: 1, brake: 0, steer: 0, hand: false }, 1 / 60); border(c, R, 1 / 60); } return c.v; }, T = R.trackAt(700); assert.ok(roll(-T - KERB * 0.8) > roll(0) - 0.3); assert.ok(roll(-T - KERB - 1.4) < roll(0) - 4, 'grass is slow');
  const c = put(700, -T - KERB - 1.4); for (let i = 0; i < 240; i++) { runDrift(c, { gas: 1, brake: 0, steer: 0, hand: false }, 1 / 60); border(c, R, 1 / 60); } assert.ok(c.v > 4, `stuck ${c.v}`);
});
const TOP = 35 * Math.PI / 180;
function robot(c, drifts) { let k = follow(c, R, 30); if (!drifts) return k; const v = Math.max(c.v, 1), q = R.point(c.s + 5 + v * 0.55), rate = wrap(Math.atan2(q[0] - c.x, q[2] - c.z) - c.h) * 2.2; let bend = 0; for (let a = 4; a < 8 + v * 0.8; a += 4) { const b = R.bendAt(c.s + a); if (Math.abs(b) > Math.abs(bend)) bend = b; } // the drifting robot of run.test.mjs
  if (c.side) { const need = rate * (v * v + 9) / (9.5 * v) * c.side, want = TOP * (1 - Math.sqrt(1 - Math.max(0, Math.min(0.97, need)))), g = c.goal * c.side; return { gas: 1, brake: +(c.v > 24), hand: false, steer: need < -0.25 || g > want + 0.06 ? -c.side : g < want - 0.05 ? c.side : 0 }; }
  return Math.abs(bend) > 0.012 && c.v > 11 && rate * bend > 0 ? { gas: 1, brake: 0, steer: Math.sign(bend), hand: Math.abs(bend) > 0.02 } : k; }
const drive = (id, kind, drifts) => { const r = newRun(id), c = put(r.from, 0, 0, 0, kind), p = newScore(); let hits = 0, grass = 0; for (let i = 0; i < 60 * 500 && !r.done; i++) { runDrift(c, robot(c, drifts), 1 / 60); const h = border(c, R, 1 / 60); hits += h > HARD; grass += c.grass > 0.5; points(p, c, h, 1 / 60); runRun(r, c, 1 / 60, R); } assert.ok(r.done, `${id} not finished: ${c.s}`); return { r, p, c, hits, grass: grass / 60 }; };
test('three laps give three times; one lap gives one', () => {
  assert.equal(SECTIONS.length, 3); for (const kind of KINDS) { const { r, hits } = drive('three', kind, false), one = drive('lap', kind, false), laps = Object.values(r.splits); assert.equal(laps.length, 3); assert.ok(Math.abs(laps.reduce((a, b) => a + b) - r.time) < 0.05); assert.equal(hits, 0); assert.ok(laps[1] < laps[0], 'the first lap starts from standing'); assert.equal(Object.keys(one.r.splits).length, 1); console.log(kind, 'calm laps', laps.map(v => v.toFixed(1)).join(' '), 'points', drive('three', kind, false).p.total); }
});
test('practice: each lap a time, driving back over the line gives nothing', () => {
  const r = newRun('free'), c = { s: r.from, v: 9 }; let n = 0; const go = to => { while (Math.abs(c.s - to) > 0.1) { c.s += Math.sign(to - c.s) * 0.1; n += !!runRun(r, c, 1 / 60, R); } }; go(R.start + 5); go(R.start - 5); go(R.start + 5); assert.equal(n, 0); go(R.start + L + 1); assert.equal(n, 1); go(R.start + L - 9); go(R.start + L + 9); assert.equal(n, 1); go(R.start + 2 * L + 1); assert.equal(n, 2); assert.equal(lapAt(R, c.s), 2); assert.equal(RUNS.free[2], Infinity);
});
test('medals: drifting three laps wins, following the road wins none; one lap is for the clock', () => {
  for (const kind of KINDS) { const a = drive('three', kind, true), one = drive('lap', kind, false); console.log(kind, 'drifting', a.p.total, 'hits', a.hits, 'grass', a.grass.toFixed(1), 's; laps', Object.values(a.r.splits).map(v => v.toFixed(1)).join(' '), '; calm lap', one.r.time.toFixed(1)); assert.ok(medalOf('three', kind, a.p.total) >= 0, `${a.p.total}`); assert.equal(medalOf('three', kind, drive('three', kind, false).p.total), -1); }
  assert.equal(medalOf('lap', 'ae86', worth('lap', 1e4, 5e5)), -1); assert.equal(medalOf('lap', 'ae86', worth('lap', undefined, 5e5)), -1); assert.equal(medalOf('lap', 'ae86', worth('lap', 20, 0)), 2);
});
test('nothing grows on the track, and the ground lies below it', () => {
  const f = fs.readFileSync(new URL('../data/circuit/world.bin', import.meta.url)), P = unpack(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); assert.ok(P.close.length > 500); for (const k of ['cherry', 'close', 'away', 'shrubs', 'grass']) for (const t of P[k]) assert.ok(land.outside(t[0], t[2]) > 0.3, `${k} on the track at ${t[0]}, ${t[2]}`);
  for (let s = 0; s < L; s += 3.7) for (const e of [-1, 0, 1]) { const p = R.point(s, e * R.halfAt(s)); assert.ok(land.height(p[0], p[2], false) < p[1] - 0.05, `ground over the track at ${s}`); }
});
