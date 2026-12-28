import test from 'node:test'; import assert from 'node:assert/strict';
import { makeCity, buildings, at, K } from '../src/rules/city.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { walls } from '../src/game/run.js';
const { hypot, sin, cos, atan2, abs, max, min, PI } = Math, C = makeCity(), B = buildings(C), wrap = a => atan2(sin(a), cos(a));

test('city: you can drive from every street to every other', () => { // steps of 4 m over all places a car fits into
  const G = 4, key = (i, j) => i * 100000 + j, seen = new Set(), todo = [[Math.round(C.start.x / G), Math.round(C.start.z / G)]]; seen.add(key(...todo[0]));
  while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (!seen.has(k) && C.room((i + a) * G, (j + b) * G) > 1) { seen.add(k); todo.push([i + a, j + b]); } } }
  for (const s of [...C.streets, ...C.places.map(p => ({ kind: p.name, line: [[p.x, p.z]] }))]) { const [x, z] = s.line[s.line.length >> 1], near = [0, 1, -1, 2, -2].some(a => [0, 1, -1, 2, -2].some(b => seen.has(key(Math.round(x / G) + a, Math.round(z / G) + b)))); assert.ok(near, `${s.kind} at ${x | 0} ${z | 0} is cut off`); }
});
test('city: the middle of every street is free, the inside of a block and the island of a roundabout are not', () => {
  for (const s of C.streets) for (const [x, z] of s.line) assert.ok(C.room(x, z) >= s.half + s.side - 1e-6); for (const [x, z] of C.mids) assert.ok(C.room(x, z) < 0); assert.ok(C.room(...at([1050, 520])) < 0); assert.equal(C.hold(...C.streets[0].line[20], 2), null);
});
test('city: hold puts a car back to where it is allowed', () => { let n = 0; for (const s of C.streets) for (let i = 2; i < s.line.length; i += 5) { const [x, z] = s.line[i], [a, b] = s.line[i - 1], l = hypot(x - a, z - b), out = s.half + s.side + 1, p = [x - (z - b) / l * out, z + (x - a) / l * out], q = C.hold(...p, 1); if (!q) continue; n++; assert.ok(C.room(...q) >= 1 - 1e-6); assert.ok(hypot(q[0] - p[0], q[1] - p[1]) <= 2 + 1e-6); } assert.ok(n > 300); });
test('city: no building stands on a street or in another one', () => { assert.ok(B.length > 1200, B.length); for (const b of B) for (const [x, z] of [[b.x, b.z], ...b.at]) assert.ok(C.room(x, z) < 0); for (const zone of ['neon', 'old', 'works', 'homes']) assert.ok(B.filter(b => b.zone === zone).length > 20, zone); });
test('city: a robot drives around the ring without a hard hit', () => {
  const ring = C.streets.filter(s => s.name === 'ring').map(s => s.line), path = []; ring.forEach((l, i) => { path.push(...l); const m = C.mids[(i + 1) % 5], e = l.at(-1), n = ring[(i + 1) % 5][0], a = atan2(e[1] - m[1], e[0] - m[0]); let d = wrap(atan2(n[1] - m[1], n[0] - m[0]) - a); if (d < 0) d += 2 * PI; for (let t = 0.1; t < d; t += 0.1) path.push([m[0] + 34 * cos(a + t), m[1] + 34 * sin(a + t)]); }); // clockwise around the island, as in Japan
  const c = newDrift(path[0][0], path[0][1], atan2(path[2][0] - path[0][0], path[2][1] - path[0][1])), dt = 1 / 60; let i = 0, here = 0, time = 0, hits = 0, top = 0;
  const long = path.reduce((s, p, i) => s + (i ? hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
  while (i < path.length - 3 && time < 600) { while (i < path.length - 1 && hypot(path[i][0] - c.x, path[i][1] - c.z) < 5 + abs(c.v) * 0.5) i++; const aim = path[i], off = n => hypot(path[n][0] - c.x, path[n][1] - c.z); while (here < i && off(here + 1) <= off(here)) here++; let v = 45; for (let j = 0; j < 100 && here + j + 4 < path.length; j++) { const [p, q, r] = [path[here + j], path[here + j + 2], path[here + j + 4]], k = abs(wrap(atan2(r[0] - q[0], r[1] - q[1]) - atan2(q[0] - p[0], q[1] - p[1]))) / max(3, hypot(r[0] - p[0], r[1] - p[1]) / 2); v = min(v, Math.sqrt(6 / max(1e-4, k) + 10 * j * 3.4)); } // the bend ahead gives the speed
    const steer = max(-0.68, min(0.68, wrap(atan2(aim[0] - c.x, aim[1] - c.z) - c.h) * 2.4)); runDrift(c, { gas: +(c.v < v), brake: +(c.v > v + 1), steer, hand: false }, dt); const w = walls(c, C, dt); if (w > 5) { hits++; console.log(`hit ${w.toFixed(1)} at ${(c.x / K + 960) | 0} ${(c.z / K + 900) | 0}, ${c.v * 3.6 | 0} km/h`); } time += dt; top = max(top, c.v); }
  console.log(`ring ${long | 0} m, robot ${time | 0} s, top ${top * 3.6 | 0} km/h, hits ${hits}`); assert.equal(hits, 0); assert.ok(time < 300);
});
