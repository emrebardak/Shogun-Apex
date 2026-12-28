import test from 'node:test'; import assert from 'node:assert/strict';
import { makeCity, buildings, at, K, UP, TOP, CLEAR } from '../src/rules/city.js'; import { newDrift, runDrift } from '../src/drift/drift.js'; import { walls } from '../src/game/run.js';
const { hypot, sin, cos, atan2, abs, max, min, round } = Math, C = makeCity(), B = buildings(C), wrap = a => atan2(sin(a), cos(a)), up = n => C.streets.filter(s => s.name === n);

test('city: you can drive to every street and place, and only ramps lead up to the ring', () => { // steps of 4 m over all places a car fits into, each at its own height
  const G = 4, key = (i, j, y) => `${i} ${j} ${round(y / 2)}`, seen = new Map(), s0 = C.start, todo = [[round(s0.x / G), round(s0.z / G), 0]]; seen.set(key(...todo[0]), 1); let steepest = 0;
  while (todo.length) { const [i, j, y] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * G, z = (j + b) * G; if (C.room(x, z, y) <= 1 || C.room(x - a * G / 2, z - b * G / 2, y) <= 0) continue; /* nor over a wall */ const h = C.height(x, z, y), k = key(i + a, j + b, h); if (seen.has(k)) continue; steepest = max(steepest, abs(h - y)); seen.set(k, 1); todo.push([i + a, j + b, h]); } }
  for (const s of [...C.streets, ...C.places.map(p => ({ kind: p.name, line: [[p.x + (p.name === 'station' ? 14 : 0), p.z, 0]] }))]) { const [x, z, y] = s.line[s.line.length >> 1]; let near = false; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const h of [-2, 0, 2]) near ||= seen.has(key(round(x / G) + a, round(z / G) + b, y + h)); assert.ok(near, `${s.kind} ${s.name} at ${x | 0} ${z | 0} ${y | 0} is cut off`); }
  assert.ok(steepest < 0.8, `a step of ${steepest} m`);
});
test('city: the middle of every street is free at its own height, and the ring is not the ground below it', () => {
  for (const s of C.streets) for (const [x, z, y] of s.line) { if (hypot(x - C.gas.x, z - C.gas.z) < 25) continue; assert.equal(C.hold(x, z, min(s.half, 4), y), null, `${s.kind} ${s.name} ${x | 0} ${z | 0}`); assert.ok(abs(C.height(x, z, y) - y) < 0.35, `${s.name} ${y} ${C.height(x, z, y)}`); }
  const [x, z] = C.beside(C.along([950, 262]), 7, 0); assert.equal(C.height(x, z, 0), 0); assert.equal(C.height(x, z, UP), UP); assert.ok(C.room(...at([1050, 520])) < 0);
});
test('city: a wall wherever the road ends, and nowhere else', () => {
  let seed = 5; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647; let n = 0; const lines = C.streets.filter(s => s.name !== 'gate');
  for (let k = 0; k < 3500; k++) { const s = k % 2 ? lines[rand() * lines.length | 0] : C.streets[2 + (rand() * 28 | 0)], i = 1 + (rand() * (s.line.length - 2) | 0), a = rand() * 6.283, d = [cos(a) * 0.25, sin(a) * 0.25]; let [x, z, y] = s.line[i]; // walks from the middle of a road in any direction to the end of the road
    for (let t = 0; t < 400 && C.room(x, z, y) > 0; t++) { y = C.height(x, z, y); x += d[0]; z += d[1]; if (C.solids.some(b => hypot(b.x - x, b.z - z) < 12)) { t = 400; } if (t >= 399) x = NaN; } if (!(x === x)) continue; n++; assert.ok(C.wall(x, z, y)[0] < 0.7 /* half a gap no car fits through */, `no wall at ${x / K + 960 | 0} ${z / K + 900 | 0} height ${y.toFixed(1)}, ${s.name}`); }
  assert.ok(n > 2500, n); let odd = 0; for (const { a, b } of C.walls) { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, y = (a[2] + b[2]) / 2, deep = C.room(x, z, y); if (deep > 0.1) odd++; } assert.equal(odd, 0, 'walls in the middle of a road');
});
test('city: hold puts a car back to where it is allowed, also beside pumps', () => {
  let n = 0; for (const s of C.streets) for (let i = 2; i < s.line.length; i += 5) { const [x, z, y] = s.line[i], [a, b] = s.line[i - 1], l = hypot(x - a, z - b), out = s.half + s.side + 1, p = [x - (z - b) / l * out, z + (x - a) / l * out], q = C.hold(...p, 1, y); if (!q || hypot(x - C.gas.x, z - C.gas.z) < 25) continue; n++; assert.ok(C.wall(...q, y)[0] >= 0.7, `${s.kind} ${s.name} ${x / K + 960 | 0} ${z / K + 900 | 0} ${p.map(Math.round)} ${q.map(Math.round)} ${C.wall(...q, y)[0]}`); } assert.ok(n > 300);
  for (const b of C.solids) { const q = C.hold(b.x + 0.1, b.z + 0.05, 1, 0); assert.ok(q && hypot(q[0] - b.x, q[1] - b.z) >= min(b.l, b.w) + 1 - 0.01, b.what); }
});
test('city: no house on a street, in another one or along the ring', () => { assert.ok(B.length > 1200, B.length); for (const b of B) { for (const [x, z] of [[b.x, b.z], ...b.at]) assert.ok(!C.covers(x, z)); assert.ok(C.ring.every(p => hypot(p[0] - b.x, p[1] - b.z) > CLEAR)); } for (const zone of ['neon', 'old', 'works', 'homes']) assert.ok(B.filter(b => b.zone === zone).length > 20, zone); });
test('city: ramps are not too steep, and roads that cross have room between them', () => {
  for (const s of C.streets) for (let i = 1; i < s.line.length; i++) { const [a, b] = [s.line[i - 1], s.line[i]]; assert.ok(abs(b[2] - a[2]) / hypot(b[0] - a[0], b[1] - a[1]) < 0.13, `${s.name} ${a}`); }
  for (const s of C.streets) if (['ramp', 'direct', 'loop', 'around'].includes(s.name)) for (let i = 3; i < s.line.length - 3; i++) { const [a, b, c] = [s.line[i - 3], s.line[i], s.line[i + 3]], A = hypot(b[0] - a[0], b[1] - a[1]), D = hypot(c[0] - b[0], c[1] - b[1]), E = hypot(c[0] - a[0], c[1] - a[1]), area = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; assert.ok(A * D * E / (4 * area + 1e-9) > 25, `${s.name} bends too sharply at ${b.map(round)}`); }
  const high = C.streets.filter(s => s.line.some(p => p[2] > 1)); for (const s of high) for (const o of C.streets) if (o !== s) for (let i = 0; i < s.line.length; i += 2) { const p = s.line[i]; for (let j = 0; j < o.line.length; j += 2) { const q = o.line[j], gap = abs(p[2] - q[2]); if (hypot(p[0] - q[0], p[1] - q[1]) < 4 && gap > 0.6) assert.ok(gap > 4.5, `${s.name} over ${o.name || o.kind}: ${gap.toFixed(1)} m at ${p.map(Math.round)}`); } }
});
// A robot that follows a line without drifting. Returns the time and the hard hits
function drive(path, v0 = 8, most = 45) {
  const c = newDrift(path[0][0], path[0][1], atan2(path[2][0] - path[0][0], path[2][1] - path[0][1]), v0), dt = 1 / 60, hits = []; let i = 0, here = 0, time = 0, top = 0; c.y = path[0][2];
  while (i < path.length - 2 && time < 600) { while (i < path.length - 1 && hypot(path[i][0] - c.x, path[i][1] - c.z) < 5 + abs(c.v) * 0.5) i++; const aim = path[i], off = n => hypot(path[n][0] - c.x, path[n][1] - c.z); while (here < i && off(here + 1) <= off(here)) here++; let v = most; for (let j = 0; j < 100 && here + j + 4 < path.length; j++) { const [p, q, r] = [path[here + j], path[here + j + 2], path[here + j + 4]], k = abs(wrap(atan2(r[0] - q[0], r[1] - q[1]) - atan2(q[0] - p[0], q[1] - p[1]))) / max(3, hypot(r[0] - p[0], r[1] - p[1]) / 2); v = min(v, Math.sqrt(6 / max(1e-4, k) + 10 * j * 3.4)); }
    const steer = max(-0.68, min(0.68, wrap(atan2(aim[0] - c.x, aim[1] - c.z) - c.h) * 2.4)); runDrift(c, { gas: +(c.v < v), brake: +(c.v > v + 1), steer, hand: false }, dt); const w = walls(c, C, dt); if (w > 5) hits.push(`${w.toFixed(1)} at ${c.x / K + 960 | 0} ${c.z / K + 900 | 0} height ${c.y.toFixed(1)}`); time += dt; top = max(top, c.v); }
  return { time, hits, top, y: c.y };
}
test('city: a robot drives both ways around the ring, and every way from the ring to the city or out of it and back, without a hard hit', () => {
  const rings = up('ring').map(s => s.line), links = up('exit').map(s => s.line); for (const l of rings) { const r = drive(l); console.log(`ring: robot ${r.time | 0} s, top ${r.top * 3.6 | 0} km/h`); assert.deepEqual(r.hits, []); assert.ok(r.time < 300); assert.ok(abs(r.y - UP) < 0.01); }
  const next = (lines, p) => { let best = [Infinity]; for (const l of lines) l.forEach((q, i) => { const d = hypot(q[0] - p[0], q[1] - p[1]); if (abs(q[2] - p[2]) < 1 && d < best[0]) best = [d, l, i]; }); return best; }, ring = i => (l, k) => l[(k + i + l.length - 1) % (l.length - 1)];
  let n = 0; for (const s of C.streets) if (['ramp', 'direct', 'loop', 'around'].includes(s.name)) { let path = s.line; const a = path[0], b = path.at(-1); // comes from the ring or a bridge and goes on there
    for (const [p, before] of [[a, true], [b, false]]) { if (p[2] < 1) continue; const [d, l, i] = next(p[2] > 12 ? links : rings, p); assert.ok(d < 8, s.name); const more = []; for (let k = 6; k < 34; k++) { const j = before ? i - k : i + k, q = p[2] > 12 ? l[j] : l[(j + l.length - 1) % (l.length - 1)]; if (q) more.push(q); } path = before ? [...more.reverse(), ...path] : [...path, ...more]; }
    const q = drive(path, 12); assert.deepEqual(q.hits, [], s.name); assert.ok(abs(q.y - path.at(-1)[2]) < 0.5, `${s.name} ends at ${q.y}`); n++; } assert.equal(n, 24);
});
test('city: the ring is for one way on each side, and every ramp joins it in that direction', () => {
  const dir = (l, i) => atan2(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]), rings = up('ring').map(s => s.line); assert.ok(rings.every(l => hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 0.01));
  for (const s of C.streets) if (['ramp', 'direct', 'loop', 'around'].includes(s.name)) for (const i of [0, s.line.length - 2]) { const p = s.line[i ? i + 1 : 0]; if (abs(p[2] - UP) > 0.1) continue; let best = [Infinity]; for (const l of rings) for (let k = 0; k < l.length - 1; k++) { const d = hypot(l[k][0] - p[0], l[k][1] - p[1]); if (d < best[0]) best = [d, dir(l, k)]; } assert.ok(abs(wrap(best[1] - dir(s.line, i))) < 0.3, s.name); }
});
test('city: a car does not shake on a ramp, at any number of pictures a second', () => { // the drawn height: its speed up or down must not jump from one picture to the next
  for (const name of ['ramp', 'loop', 'around', 'direct']) for (const fps of [60, 75, 144]) { const L = up(name)[0].line, c = newDrift(L[0][0], L[0][1], atan2(L[1][0] - L[0][0], L[1][1] - L[0][1]), 18); c.y = L[0][2]; let i = 0, y, v, worst = 0;
    for (let n = 0; n < 20 * fps && i < L.length - 2; n++) { while (i < L.length - 1 && hypot(L[i][0] - c.x, L[i][1] - c.z) < 12) i++; runDrift(c, { gas: +(c.v < 18), brake: 0, steer: max(-0.6, min(0.6, wrap(atan2(L[i][0] - c.x, L[i][1] - c.z) - c.h) * 2.4)), hand: false }, 1 / fps); walls(c, C, 1 / fps); if (y !== undefined) { const now = (c.y - y) * fps; if (v !== undefined && n > 5) worst = max(worst, abs(now - v)); v = now; } y = c.y; }
    assert.ok(worst < 0.4 /* the slope of the road itself changes by up to 0.34 */, `${name} at ${fps}: ${worst.toFixed(2)} m/s`); }
});
