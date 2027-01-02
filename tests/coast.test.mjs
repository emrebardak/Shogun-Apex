// The coast road: length, bends, slopes, no parking area of Haruna, ground below the road, and a robot that drives all of it without a touch.
import test from 'node:test'; import assert from 'node:assert/strict';
import { makeCoast, BRIDGE, CELL } from '../src/rules/coast.js'; import { PARK } from '../src/rules/road.js'; import { allowed, border, follow, HARD } from '../src/game/run.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { CAR } from '../src/drift/cars.js';
const C = makeCoast(), R = C.road, { abs, max, min, hypot, floor } = Math, bridge = s => s > BRIDGE[0] - 8 && s < BRIDGE[1] + 8;

test('the line: length, bends, slope, width and distance between legs', () => {
  assert.ok(abs(R.length - 5198) < 6, `${R.length}`); const tight = 1 / max(...R.bend.map(abs)); assert.ok(tight > 26 && tight < 30, `${tight}`);
  assert.ok(R.bendAt(1140) < -0.01 && R.bendAt(4000) < -0.004 && R.bendAt(3100) > 0.004, 'left is positive, as in data/road.json'); assert.ok(R.height(1140, -4) < R.height(1140, 4) && R.height(3100, 4) < R.height(3100, -4), 'the inside of a bend lies lower'); assert.ok(max(...R.tilt.map(abs)) <= 0.0751);
  for (let i = 1; i < R.N; i++) { assert.ok(abs(hypot(R.x[i] - R.x[i - 1], R.z[i] - R.z[i - 1]) - 2) < 0.05, `even steps ${i}`); assert.ok(abs(R.y[i] - R.y[i - 1]) / 2 < 0.085, `too steep ${i}`); assert.ok(abs(R.half[i] - R.half[i - 1]) < 0.2, `width ${i}`); assert.ok(R.half[i] >= 5 && R.half[i] <= 7); }
  for (const [s, w] of [[500, 5], [1140, 6.5], [1850, 6.5], [2300, 5], [3100, 5.5], [3600, 5.5], [4000, 7], [4600, 6], [4900, 6.5]]) assert.ok(abs(R.halfAt(s) - w) < 0.01, `half ${s}: ${R.halfAt(s)}`);
  let near = 1e9; for (let a = 0; a < R.N; a += 2) for (let b = a + 60; b < R.N; b += 2) near = min(near, hypot(R.x[a] - R.x[b], R.z[a] - R.z[b])); assert.ok(near > 60, `legs ${near}`);
  assert.ok(R.start === 80 && R.finish === 5030 && R.finish < R.length - 100); for (const [n, s] of C.jumps) assert.ok(s >= R.start && s < R.finish && C.where(s), n); assert.equal(C.where(3600), 'Bridge');
});
test('no parking area, no gorge: both sides have the same border everywhere', () => {
  assert.ok(R.park.s1 < 0 && R.bridge.s1 < 0); for (let s = 12; s < R.length - 12; s += 3) for (const m of [0.92, 2.17]) { const a = allowed(R, s, 30, m), b = allowed(R, s, -30, m); assert.ok(a.s === s && b.s === s && abs(a.d - R.halfAt(s) + m) < 1e-9 && abs(a.d + b.d) < 1e-9, `${s}: ${a.d} ${b.d}`); } assert.ok(PARK.d === 38, 'Haruna keeps its own');
});
test('walking along both edges, the place never jumps to another leg', () => {
  for (const e of [-1, 0, 1]) { let near = 2; for (let s = 2; s < R.length - 2; s += 0.5) { const d = e * (R.halfAt(s) - 1), p = R.point(s, d), f = R.find(p[0], p[2], near); assert.ok(abs(f.s - s) < 1.2 && abs(f.d - d) < 0.25, `lost at ${s} ${d}: ${f.s} ${f.d}`); near = f.s; } }
});
test('the ground: never over the road, and as high as the road at its edge', () => {
  const net = new Map(), at = (i, j) => { const k = i * 1e5 + j; if (!net.has(k)) net.set(k, C.land(i * CELL, j * CELL, true)); return net.get(k); }, high = (x, z) => { const u = x / CELL, v = z / CELL, i = floor(u), j = floor(v); return max(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)); }; // no triangle of the net is higher than its corners
  for (let s = 1; s < R.length - 8; s += 2) for (let d = -1; d <= 1; d += 0.25) { const p = R.point(s, d * R.halfAt(s)); assert.ok(high(p[0], p[2]) < p[1] - 0.3, `ground over the road at ${s} ${d}: ${high(p[0], p[2]) - p[1]}`); }
  for (let s = 10; s < R.length - 10; s += 2) if (!bridge(s)) for (const e of [1, -1]) { const p = R.point(s, e * (R.halfAt(s) + 0.5)); assert.ok(abs(C.land(p[0], p[2]) - R.val(R.y, s)) < 0.35, `gap at ${s} ${e}: ${C.land(p[0], p[2]) - R.val(R.y, s)}`); }
});
test('sea below the bridge, no water on the road, no house near it', () => {
  for (let s = BRIDGE[0] + 50; s < BRIDGE[1] - 45; s += 5) { const p = R.point(s); assert.ok(C.land(p[0], p[2]) < 0, `land below the bridge at ${s}`); } assert.ok(min(...R.y) > 5);
  assert.ok(C.houses.length > 60); for (const h of [...C.houses, ...C.quays, C.tower]) for (let i = 0; i < R.N; i += 2) assert.ok(hypot(R.x[i] - h.x, R.z[i] - h.z) > R.half[i] + hypot(h.w, h.d) / 2 + 1, `box at ${i * 2}`);
});
test('a driver who only follows the road: at 72 km/h it touches nothing, at 108 km/h it never hits hard', () => {
  for (const kind of Object.keys(CAR).filter(k => !CAR[k].out)) for (const top of [20, 30]) { const p = R.point(R.start), t = R.dir(R.start), c = newDrift(p[0], p[2], Math.atan2(t[0], t[1]), 0, kind); c.s = R.start; let time = 0, touched = 0, hard = 0; for (; time < 600 && c.s < R.finish; time += 1 / 60) { runDrift(c, follow(c, R, top), 1 / 60); hard = max(hard, border(c, R, 1 / 60)); touched += c.touch > 0; } assert.ok(c.s >= R.finish && hard < HARD && (top > 20 || !touched), `${kind} ${top} ${c.s} ${touched} ${hard}`); console.log(kind, top * 3.6, 'km/h:', time.toFixed(0), 's, hardest touch', hard.toFixed(1), 'm/s'); }
});
test('pushing against the barriers all the way: never outside, never a broken number', () => {
  for (const turn of [1, -1]) { const p = R.point(R.start), t = R.dir(R.start), c = newDrift(p[0], p[2], Math.atan2(t[0], t[1]), 0, 'ae86'); c.s = R.start; for (let i = 0; i < 60 * 240; i++) { const k = follow(c, R, 22); runDrift(c, { ...k, steer: i % 240 < 60 ? turn * 0.6 : k.steer }, 1 / 60); border(c, R, 1 / 60); assert.ok([c.x, c.z, c.v, c.y].every(Number.isFinite) && abs(c.d) <= R.halfAt(c.s) - 0.9, `outside at ${c.s} ${c.d}`); } assert.ok(c.s > 1500, `stuck at ${c.s}`); }
});
