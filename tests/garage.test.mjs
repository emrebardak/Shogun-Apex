// The garage: the tree is whole, stands clear of the car, and its crown hangs into the picture
import assert from 'node:assert'; import * as THREE from '../lib/three.module.min.js'; import { cherryTree, ROOM, ROOT, PLATE, HANGING } from '../src/world/garage.js';
const a = cherryTree(), b = cherryTree(), box = g => new THREE.Box3().setFromBufferAttribute(g.attributes.position), wood = box(a.wood), crown = box(a.leaves), size = crown.getSize(new THREE.Vector3());
for (const g of [a.wood, a.leaves]) { assert(g.attributes.position.array.every(Number.isFinite)); assert(Math.max(...g.index.array.slice(0, 60000)) < g.attributes.position.count); }
assert.deepEqual(a.leaves.attributes.position.array, b.leaves.attributes.position.array); // the same tree every time
assert(a.blossoms > 3000 && a.blossoms < 8000, `blossoms ${a.blossoms}`); assert(size.x > 5 && size.z > 4 && crown.max.y > 4, `crown ${size.toArray()}`); assert(wood.min.y < 0);
const p = a.leaves.attributes.position; for (let i = 0; i < p.count; i++) assert(Math.hypot(p.getX(i) + ROOT.x, p.getZ(i) + ROOT.z) > 2.4 || p.getY(i) + ROOT.y > 2.2, 'a branch touches the car');
assert(ROOT.z < ROOM.back - 1 && ROOT.z > ROOM.wall + 2 && ROOT.x > ROOM.open[0] && ROOT.x < ROOM.open[1]); assert(PLATE > 0 && PLATE < 0.2);
// nothing of the tree sticks in the beam, the roof, the posts, the walls or a lantern, and yet blossoms come inside
const { back, high, wall, open: [x0, x1] } = ROOM; let inside = 0; for (const g of [a.wood, a.leaves]) { const p = g.attributes.position, ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const v = [0, 1, 2].map(k => [p.getX(ix[i + k]) + ROOT.x, p.getY(ix[i + k]) + ROOT.y, p.getZ(ix[i + k]) + ROOT.z]), lo = k => Math.min(...v.map(q => q[k])), hi = k => Math.max(...v.map(q => q[k])), at = v[0].map(n => n.toFixed(2)).join();
  if (g === a.leaves && lo(2) > back) inside++; assert(!(hi(2) > back - 0.3 && hi(1) > high - 0.13), 'in the beam or the roof: ' + at); assert(!(hi(2) > back - 0.13 && lo(2) < back + 0.13 && (lo(0) < x0 + 0.13 || hi(0) > x1 - 0.13)), 'in a post: ' + at); assert(!(lo(2) < wall + 0.5 && lo(1) < 2.95), 'in the garden wall: ' + at);
  for (const [x, y, r] of HANGING) assert(!v.some(q => Math.hypot(q[0] - x, q[2] - back - 0.4) < r && q[1] > y - 0.45), 'in a lantern: ' + at); } }
assert(inside / 2 > 150, `only ${inside / 2} bunches come inside`);
console.log('garage ok', inside / 2, 'inside,', a.blossoms, 'blossoms, crown', size.toArray().map(v => v.toFixed(1)).join(' x '));
