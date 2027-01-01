// The circuit: the loop closes, no place on it is ever lost, and laps, grass and medals work.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { makeRoad, KERB, PITS, pitLane } from '../src/rules/road.js'; import { makeLand } from '../src/world/land.js'; import { unpack } from '../src/world/places.js'; import { newDrift, runDrift, tuned } from '../src/drift/drift.js'; import { newScore, runScore } from '../src/drift/points.js'; import { CAR } from '../src/drift/cars.js';
import { RUNS, SECTIONS, choose, HARD, allowed, border, newRun, runRun, follow, medalOf, worth, lapAt } from '../src/game/run.js';
const json = f => JSON.parse(fs.readFileSync(new URL('../data/circuit/' + f, import.meta.url))), R = makeRoad(json('road.json'), json('heights.json')), L = R.length, land = makeLand(R, json('land.json')); choose(R);
const put = (s, d = 0, turn = 0, v = 0, kind = 'ae86') => { const p = R.point(s, d), t = R.dir(s), c = newDrift(p[0], p[2], Math.atan2(t[0], t[1]) + turn, v, kind); c.s = s; c.d = d; return c; }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), KINDS = Object.keys(CAR).filter(k => !CAR[k].out);

test('the loop closes: no step where the line meets itself, and a lap later is the same place', () => {
  assert.ok(Math.abs(L - 1027) < 0.5); assert.equal(R.start, 50, 'START in street.js draws the grid for 50'); for (let i = 0; i < R.N; i++) { const j = (i + 1) % R.N; assert.ok(Math.abs(Math.hypot(R.x[j] - R.x[i], R.z[j] - R.z[i]) - R.step) < 0.1, `step ${i}`); assert.ok(Math.abs(R.y[j] - R.y[i]) < 0.1 && Math.abs(R.bend[j] - R.bend[i]) < 0.03, `jump ${i}`); assert.ok(Math.abs(R.bend[i]) * R.half[i] < 0.92, `edges cross ${i}`); }
  for (const s of [0, 3.3, 500, L - 0.5]) for (const k of [-1, 1, 2]) R.point(s, 3).forEach((v, q) => assert.ok(Math.abs(v - R.point(s + k * L, 3)[q]) < 1e-6));
});
test('walking along both edges for two laps, the place never jumps', () => {
  for (const e of [-1, 0, 1]) { let near = -20; for (let s = -20; s < L * 2; s += 0.5) { const d = e * (R.halfAt(s) - 0.92), p = R.point(s, d), f = R.find(p[0], p[2], near); assert.ok(Math.abs(f.s - s) < 3 && Math.abs(f.d - d) < 0.5, `lost at ${s} ${d}: ${f.s} ${f.d}`); near = f.s; } }
});
const inRoom = c => { const h = R.halfAt(c.s) - 0.9, u = R.local(c.s); return Math.abs(c.d) <= h || c.d > 0 && u >= PITS.s0 + 0.9 && u <= PITS.s1 - 0.9 && c.d <= PITS.d - 0.9; };
test('random keys: always inside the barrier, never a broken number', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (const kind of KINDS) for (const [s, d] of [[40, 0], [200, 0], [520, 0], [860, 0], [940, 0], [14, 13], [45, 13], [15, 32], [68, 34], [88, 9]]) { const c = put(s, d, 0, 0, kind); let k = {}; for (let i = 0; i < 1500; i++) { if (i % 14 === 0) k = { gas: +(rnd() < 0.8), brake: +(rnd() < 0.12), steer: [-1, 0, 1][rnd() * 3 | 0], hand: rnd() < 0.15 }; runDrift(c, k, 1 / 60); border(c, R, 1 / 60); assert.ok([c.x, c.z, c.v, c.a].every(Number.isFinite) && inRoom(c), `outside at ${c.s} ${c.d}`); } }
});
test('pits: every place there is found again, on every lap, and nothing solid lets a car in', () => {
  for (const k of [0, 2]) for (let u = PITS.s0 + 1; u < PITS.s1; u += 1.5) { let near = u + k * L; for (let d = 0; d < PITS.d - 0.9; d += 0.5) { const p = R.point(u + k * L, d), f = R.find(p[0], p[2], near); assert.ok(Math.abs(f.s - u - k * L) < 1.2 && Math.abs(f.d - d) < 0.6, `lost at ${u} ${d}: ${f.s} ${f.d}`); near = f.s; } }
  const free = (u, d) => { const q = allowed(R, u + L, d, 0.92); return Math.hypot(q.s - u - L, q.d - d) < 0.02; }; let n = 0; for (let u = PITS.s0 + 1; u < PITS.s1 - 1; u += 0.8) for (let d = 0; d < PITS.d - 1; d += 0.8) if (free(u, d)) for (let k = 0; k < 8; k++) { const q = allowed(R, u + L + Math.cos(k * Math.PI / 4) * 0.7, d + Math.sin(k * Math.PI / 4) * 0.7, 0.92); n++; assert.ok(free(R.local(q.s), q.d), `inside at ${u} ${d}: ${R.local(q.s)} ${q.d}`); } assert.ok(n > 5000);
});
test('pit road: a careful driver goes through it from the track and back, without grass or a hit', () => {
  for (const kind of KINDS) { const c = put(L - 22, 0, 0, 8, kind); let grass = 0, hard = 0, far = 0; for (let i = 0; i < 60 * 40 && c.s < L + 100; i++) { const a = c.s + 6, d = pitLane(R.local(a)) ?? 0, p = R.point(a, d), steer = Math.max(-0.68, Math.min(0.68, wrap(Math.atan2(p[0] - c.x, p[2] - c.z) - c.h) * 2.4)); runDrift(c, { gas: +(c.v < 11), brake: 0, steer, hand: false }, 1 / 60); hard = Math.max(hard, border(c, R, 1 / 60)); grass = Math.max(grass, c.grass); far = Math.max(far, c.d); } assert.ok(c.s >= L + 100 && far > 12.5 && !grass && !hard, `${kind} ${c.s} ${far} ${grass} ${hard}`); }
});
test('wheels: the surface under them has no step higher than a kerb, and is flat on asphalt and in the pits', () => {
  let kerbs = 0; for (let q = 0; q < L; q += 5) for (const side of [1, -1]) for (const snow of [false, true]) { const T = R.trackAt(q); kerbs += R.kerb(q, side); for (let e = -2; e < 3; e += 0.02) { const h = R.bump(q, side * (T + e), snow), n = R.bump(q, side * (T + e + 0.02), snow); assert.ok(h >= -0.031 && h <= 0.081 && Math.abs(n - h) < 0.04, `${q} ${side} ${e} ${h} ${n}`); if (e < 0) assert.equal(h, 0); } } assert.ok(kerbs > 200);
  for (const [s, d] of [[45, 13], [45, 34], [-4, 21]]) assert.equal(R.bump(s, d, true), 0);
});
test('grass slows the car down but never holds it; the kerb is still road', () => {
  const roll = d => { const c = put(700, d, 0, 25); for (let i = 0; i < 60; i++) { runDrift(c, { gas: 1, brake: 0, steer: 0, hand: false }, 1 / 60); border(c, R, 1 / 60); } return c.v; }, T = R.trackAt(700); assert.ok(roll(-T - KERB * 0.8) > roll(0) - 0.3); assert.ok(roll(-T - KERB - 1.4) < roll(0) - 4, 'grass is slow');
  const c = put(700, -T - KERB - 1.4); for (let i = 0; i < 240; i++) { runDrift(c, { gas: 1, brake: 0, steer: 0, hand: false }, 1 / 60); border(c, R, 1 / 60); } assert.ok(c.v > 4, `stuck ${c.v}`);
});
const TOP = 35 * Math.PI / 180;
function robot(c, drifts) { let k = follow(c, R, 30); if (!drifts) return k; const v = Math.max(c.v, 1), q = R.point(c.s + 5 + v * 0.55), rate = wrap(Math.atan2(q[0] - c.x, q[2] - c.z) - c.h) * 2.2; let bend = 0; for (let a = 4; a < 8 + v * 0.8; a += 4) { const b = R.bendAt(c.s + a); if (Math.abs(b) > Math.abs(bend)) bend = b; } // the drifting robot of run.test.mjs
  if (c.side) { const need = rate * (v * v + 9) / (9.5 * v) * c.side, want = TOP * (1 - Math.sqrt(1 - Math.max(0, Math.min(0.97, need)))), g = c.goal * c.side; return { gas: 1, brake: +(c.v > 24), hand: false, steer: need < -0.25 || g > want + 0.06 ? -c.side : g < want - 0.05 ? c.side : 0 }; }
  return Math.abs(bend) > 0.012 && c.v > 11 && rate * bend > 0 ? { gas: 1, brake: 0, steer: Math.sign(bend), hand: Math.abs(bend) > 0.02 } : k; }
const drive = (id, kind, drifts, snow = false) => { const r = newRun(id), c = put(r.from, 0, 0, 0, kind), p = newScore(); c.snow = snow; let hits = 0, grass = 0; for (let i = 0; i < 60 * 500 && !r.done; i++) { runDrift(c, robot(c, drifts), 1 / 60); const h = border(c, R, 1 / 60); hits += h > HARD; grass += c.grass > 0.5; runScore(p, c, 1 / 60, h, c.s); runRun(r, c, 1 / 60, R); } assert.ok(r.done, `${id} not finished: ${c.s}`); return { r, p, c, hits, grass: grass / 60 }; };
test('three laps give three times; one lap gives one', () => {
  assert.equal(SECTIONS.length, 3); for (const kind of KINDS) { const { r, hits } = drive('three', kind, false), one = drive('lap', kind, false), laps = Object.values(r.splits); assert.equal(laps.length, 3); assert.ok(Math.abs(laps.reduce((a, b) => a + b) - r.time) < 0.05); assert.equal(hits, 0); assert.ok(laps[1] < laps[0], 'the first lap starts from standing'); assert.equal(Object.keys(one.r.splits).length, 1); console.log(kind, 'calm laps', laps.map(v => v.toFixed(1)).join(' '), 'points', drive('three', kind, false).p.total); }
});
test('practice: each lap a time, driving back over the line gives nothing', () => {
  const r = newRun('free'), c = { s: r.from, v: 9 }; let n = 0; const go = to => { while (Math.abs(c.s - to) > 0.1) { c.s += Math.sign(to - c.s) * 0.1; n += !!runRun(r, c, 1 / 60, R); } }; go(R.start + 5); go(R.start - 5); go(R.start + 5); assert.equal(n, 0); go(R.start + L + 1); assert.equal(n, 1); go(R.start + L - 9); go(R.start + L + 9); assert.equal(n, 1); go(R.start + 2 * L + 1); assert.equal(n, 2); assert.equal(lapAt(R, c.s), 2); assert.equal(RUNS.free[2], Infinity);
});
test('medals: drifting one lap or three wins, following the road wins none', () => {
  for (const kind of KINDS) { const a = drive('three', kind, true), one = drive('lap', kind, false); console.log(kind, 'drifting', a.p.total, 'hits', a.hits, 'grass', a.grass.toFixed(1), 's; laps', Object.values(a.r.splits).map(v => v.toFixed(1)).join(' '), '; calm lap', one.r.time.toFixed(1)); assert.ok(medalOf('three', kind, a.p.total) >= 0, `${a.p.total}`); assert.equal(medalOf('three', kind, drive('three', kind, false).p.total), -1); assert.ok(medalOf('lap', kind, drive('lap', kind, true).p.total) >= 0, kind); assert.equal(medalOf('lap', kind, one.p.total), -1); }
  assert.equal(medalOf('lap', 'ae86', worth(1e4, 5e5)), 2, 'points count, not the time'); assert.equal(medalOf('lap', 'ae86', worth(20, 0)), -1); assert.equal(medalOf('lap', 'ae86', worth(20, undefined)), -1);
});
test('snow: the calm driver finishes without a hit, slower, and only drifting wins a medal', () => {
  for (const kind of KINDS) { const dry = drive('lap', kind, false), cold = drive('lap', kind, false, true), T = cold.r.time; assert.equal(cold.hits, 0); assert.ok(T > dry.r.time * 1.15, `${T}`); assert.equal(medalOf('lap', kind, cold.p.total, true), -1); }
  assert.ok(medalOf('lap', 'ae86', drive('lap', 'ae86', true, true).p.total, true) >= 0);
  assert.ok(medalOf('three', 'ae86', drive('three', 'ae86', true, true).p.total, true) >= 0); assert.equal(medalOf('three', 'ae86', drive('three', 'ae86', false, true).p.total, true), -1);
});
test('nothing grows on the track, and the ground lies below it', () => {
  const f = fs.readFileSync(new URL('../data/circuit/world.bin', import.meta.url)), P = unpack(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); assert.ok(P.close.length > 500); for (const k of ['cherry', 'close', 'away', 'shrubs', 'grass']) for (const t of P[k]) assert.ok(land.outside(t[0], t[2]) > 0.3, `${k} on the track at ${t[0]}, ${t[2]}`);
  for (let s = 0; s < L; s += 3.7) for (const e of [-1, 0, 1]) { const p = R.point(s, e * R.halfAt(s)); assert.ok(land.height(p[0], p[2], false) < p[1] - 0.05, `ground over the track at ${s}`); }
});
test('the grip tune on the circuit: the clock counts on every run, 60 % of the grip gives silver and 75 % gold', () => {
  const go = (id, snow, use) => { const r = newRun(id), c = put(r.from), T = tuned('ae86', snow, true); Object.assign(c, { snow, race: true }); let hits = 0; for (let i = 0; i < 60 * 400 && !r.done; i++) { runDrift(c, follow(c, R, 75, { side: T.turn * use, stop: 9 * T.stop }), 1 / 60); hits += border(c, R, 1 / 60) > HARD; runRun(r, c, 1 / 60, R); } assert.ok(r.done && !hits, `${id} ${c.s} ${hits}`); return medalOf(id, 'ae86', worth(r.time, 0, true), snow, true); };
  for (const id of ['lap', 'three']) for (const snow of [false, true]) assert.deepEqual([0.6, 0.75].map(use => go(id, snow, use)), [1, 2], `${id} ${snow}`);
});
