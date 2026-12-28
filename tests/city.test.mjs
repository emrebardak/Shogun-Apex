import test from 'node:test'; import assert from 'node:assert/strict';
import { makeCity, buildings, at, K, UP, TOP, CLEAR } from '../src/rules/city.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { walls } from '../src/game/run.js';
const { hypot, sin, cos, atan2, abs, max, min, round } = Math, C = makeCity(), B = buildings(C), wrap = a => atan2(sin(a), cos(a)), up = n => C.streets.filter(s => s.name === n);

test('city: you can drive to every street and place, and only ramps lead up to the ring', () => { // steps of 4 m over all places a car fits into, each at its own height
  const G = 4, key = (i, j, y) => `${i} ${j} ${round(y / 2)}`, seen = new Map(), s0 = C.start, todo = [[round(s0.x / G), round(s0.z / G), 0]]; seen.set(key(...todo[0]), 1); let steepest = 0;
  while (todo.length) { const [i, j, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * G, z = (j + b) * G; if (C.room(x, z, y) <= 1 || C.room(x - a * G / 2, z - b * G / 2, y) <= 0) continue; /* nor over a wall */ const h = C.height(x, z, y), k = key(i + a, j + b, h); if (seen.has(k)) continue; steepest = max(steepest, abs(h - y)); seen.set(k, 1); todo.push([i + a, j + b, h]); } }
  for (const s of [...C.streets, ...C.places.map(p => ({ kind: p.name, line: [[p.x + (p.name === 'station' ? 14 : 0), p.z, 0]] }))]) { const [x, z, y] = s.line[s.line.length >> 1]; let near = false; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const h of [-2, 0, 2]) near ||= seen.has(key(round(x / G) + a, round(z / G) + b, y + h)); assert.ok(near, `${s.kind} ${s.name} at ${x | 0} ${z | 0} ${y | 0} is cut off`); }
  assert.ok(steepest < 0.8, `a step of ${steepest} m`);
});
test('city: the middle of every street is free at its own height, and the ring is not the street below it', () => {
  for (const s of C.streets) if (s.name !== 'under') for (const [x, z, y] of s.line) { if (C.posts.some(p => y < 1 && hypot(p.x - x, p.z - z) < 12) || hypot(x - C.gas.x, z - C.gas.z) < 25) continue; assert.ok(C.room(x, z, y) >= s.half + s.side - 0.5, `${s.kind} ${x | 0} ${z | 0}`); assert.ok(abs(C.height(x, z, y) - y) < 0.35); }
  const [x, z] = C.beside(C.along([1200, 1590]) + 60, 3, 0); assert.equal(C.height(x, z, 0), 0); assert.equal(C.height(x, z, UP), UP); assert.ok(C.room(...at([1050, 520])) < 0);
});
test('city: hold puts a car back to where it is allowed, also beside pillars and pumps', () => {
  let n = 0; for (const s of C.streets) for (let i = 2; i < s.line.length; i += 5) { const [x, z, y] = s.line[i], [a, b] = s.line[i - 1], l = hypot(x - a, z - b), out = s.half + s.side + 1, p = [x - (z - b) / l * out, z + (x - a) / l * out], q = C.hold(...p, 1, y); if (!q || hypot(x - C.gas.x, z - C.gas.z) < 25) continue; n++; assert.ok(C.room(...q, y) >= 1 - 1e-6); assert.ok(hypot(q[0] - p[0], q[1] - p[1]) <= 2.2, `${s.kind} ${x | 0} ${z | 0}`); } assert.ok(n > 300);
  for (const b of C.solids) { const q = C.hold(b.x + 0.1, b.z + 0.05, 1, 0); assert.ok(q && hypot(q[0] - b.x, q[1] - b.z) >= min(b.l, b.w) + 1 - 0.01, b.what); }
});
test('city: no house on a street, in another one or along the ring', () => { assert.ok(B.length > 1200, B.length); for (const b of B) { for (const [x, z] of [[b.x, b.z], ...b.at]) assert.ok(!C.covers(x, z)); assert.ok(C.ring.every(p => hypot(p[0] - b.x, p[1] - b.z) > CLEAR)); } for (const zone of ['neon', 'old', 'works', 'homes']) assert.ok(B.filter(b => b.zone === zone).length > 20, zone); });
test('city: ramps are not too steep, and roads that cross have room between them', () => {
  for (const s of C.streets) for (let i = 1; i < s.line.length; i++) { const [a, b] = [s.line[i - 1], s.line[i]]; assert.ok(abs(b[2] - a[2]) / hypot(b[0] - a[0], b[1] - a[1]) < 0.13, `${s.name} ${a}`); }
  const high = C.streets.filter(s => s.line.some(p => p[2] > 1)); for (const s of high) for (const o of C.streets) if (o !== s) for (let i = 0; i < s.line.length; i += 2) { const p = s.line[i]; for (let j = 0; j < o.line.length; j += 2) { const q = o.line[j], gap = abs(p[2] - q[2]); if (hypot(p[0] - q[0], p[1] - q[1]) < 4 && gap > 0.6) assert.ok(gap > 4.5, `${s.name} over ${o.name || o.kind}: ${gap.toFixed(1)} m at ${p.map(Math.round)}`); } }
});
// A robot that follows a line without drifting. Returns the time and the hard hits
function drive(path, v0 = 8, most = 45) {
  const c = newDrift(path[0][0], path[0][1], atan2(path[2][0] - path[0][0], path[2][1] - path[0][1]), v0), dt = 1 / 60, hits = []; let i = 0, here = 0, time = 0, top = 0; c.y = path[0][2];
  while (i < path.length - 2 && time < 600) { while (i < path.length - 1 && hypot(path[i][0] - c.x, path[i][1] - c.z) < 5 + abs(c.v) * 0.5) i++; const aim = path[i], off = n => hypot(path[n][0] - c.x, path[n][1] - c.z); while (here < i && off(here + 1) <= off(here)) here++; let v = most; for (let j = 0; j < 100 && here + j + 4 < path.length; j++) { const [p, q, r] = [path[here + j], path[here + j + 2], path[here + j + 4]], k = abs(wrap(atan2(r[0] - q[0], r[1] - q[1]) - atan2(q[0] - p[0], q[1] - p[1]))) / max(3, hypot(r[0] - p[0], r[1] - p[1]) / 2); v = min(v, Math.sqrt(6 / max(1e-4, k) + 10 * j * 3.4)); }
    const steer = max(-0.68, min(0.68, wrap(atan2(aim[0] - c.x, aim[1] - c.z) - c.h) * 2.4)); runDrift(c, { gas: +(c.v < v), brake: +(c.v > v + 1), steer, hand: false }, dt); const w = walls(c, C, dt); if (w > 5) hits.push(`${w.toFixed(1)} at ${c.x / K + 960 | 0} ${c.z / K + 900 | 0} height ${c.y.toFixed(1)}`); time += dt; top = max(top, c.v); }
  return { time, hits, top, y: c.y };
}
test('city: a robot drives around the ring, up and down every ramp and through both junctions without a hard hit', () => {
  const long = C.ring.reduce((s, p, i) => s + (i ? hypot(p[0] - C.ring[i - 1][0], p[1] - C.ring[i - 1][1]) : 0), 0), r = drive(C.ring); console.log(`ring ${long | 0} m, robot ${r.time | 0} s, top ${r.top * 3.6 | 0} km/h`); assert.deepEqual(r.hits, []); assert.ok(r.time < 300); assert.equal(r.y, UP);
  let n = 0; for (const s of C.streets) if (['ramp', 'direct', 'loop', 'around'].includes(s.name)) for (const line of [s.line, [...s.line].reverse()]) { const q = drive(line), end = line.at(-1)[2]; assert.deepEqual(q.hits, [], s.name); assert.ok(abs(q.y - end) < 0.5, `${s.name} ends at ${q.y}, not ${end}`); n++; } assert.equal(n, 48);
});
