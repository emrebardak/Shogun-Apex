import fs from 'node:fs'; import assert from 'node:assert/strict'; import { makeRoad, PARK } from '../src/rules/road.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url))), R = makeRoad(J('road.json'), J('heights.json'));
assert.equal(R.length, 7760); assert.ok(Math.abs(R.y[0] - 1170) < 1 && Math.abs(R.val(R.y, R.finish) - 721) < 2, 'real heights at both ends');
for (let i = 1; i < R.N; i++) { assert.ok(Math.abs(Math.hypot(R.x[i] - R.x[i - 1], R.z[i] - R.z[i - 1]) - 2) < 0.05, 'even steps ' + i); assert.ok(Math.abs(R.y[i] - R.y[i - 1]) < 0.3, 'no step in height ' + i); assert.ok(Math.abs(R.bend[i]) * (R.half[i] + 1.5) < 0.75, 'edges do not cross ' + i); }
assert.ok(R.bendAt(760) < -0.05, 'first hairpin turns right'); assert.ok(Math.max(...R.half) > 4.9 && Math.min(...R.half) >= 4);
// walking along both edges, the place never jumps to a neighbour leg
for (const e of [-1, 0, 1]) { let near = 2; for (let s = 2; s < R.length - 2; s += 0.5) { const d = e * (R.halfAt(s) - 1), p = R.point(s, d), f = R.find(p[0], p[2], near); assert.ok(Math.abs(f.s - s) < 1.2 && Math.abs(f.d - d) < 0.25, `lost at ${s} ${d}: ${f.s} ${f.d}`); near = f.s; } }
// borders
assert.equal(R.hold(1000, 0, 1), null); assert.equal(R.hold(1000, 9, 1).d, R.halfAt(1000) - 1); assert.equal(R.hold(40, 20, 1), null); assert.equal(R.hold(40, 60, 1).d, PARK.d - 1); assert.equal(R.hold(40, -9, 1).d, -R.halfAt(40) + 1);
for (let k = 0; k < 20000; k++) { const s = Math.random() * 130, d = Math.random() * 90 - 40, h = R.hold(s, d, 1.1); if (h) assert.equal(R.hold(h.s, h.d, 1.0999), null, `${s} ${d}`); }
console.log('road ok');
