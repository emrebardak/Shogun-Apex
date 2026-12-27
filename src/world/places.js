// Where trees, bushes and poles stand, so that nothing grows into anything else. No graphics in here.
import { noise, seeded } from './land.js'; import { PARK } from '../rules/road.js';
const { sin, cos, PI, max, min, floor, hypot, atan2 } = Math;
export const POLE = 11.4; // height of the poles: their wires hang above the cherry trees
export function polesOf(road, land, from, to) { // poles on the side of the hill, about every 31 m. chain: false where the wires stop
  const out = []; let old = null; for (let s = from + 12; s < to - 5; s += 31) { const hill = land.wallAt(s, 1) >= land.wallAt(s, -1) ? 1 : -1, side = old && land.wallAt(s, hill) < 0.6 ? old.side : hill, q = road.point(s, side * (road.halfAt(s) + 2.9)), p = [q[0], land.height(q[0], q[2]), q[2]], t = road.dir(s); if (land.outside(p[0], p[2]) < 2.4) { old = null; continue; } const now = { side, p, a: atan2(t[0], t[1]), chain: !!old && hypot(p[0] - old.p[0], p[2] - old.p[2]) < 40 }; out.push(now); old = now; }
  return out; }
export const wire = (a, b, x, f) => { const e = q => [q.p[0] + cos(q.a) * x, q.p[1] + POLE - 0.45, q.p[2] - sin(q.a) * x], A = e(a), B = e(b); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - 3.6 * f * (1 - f), A[2] + (B[2] - A[2]) * f]; };
// Everything that takes room is a round pillar: middle x z, radius, from height, to height. A tree is two of them, trunk and crown
export function makeRoom() {
  const CELL = 8, cells = new Map(), key = (i, j) => i * 65536 + j; let widest = 1;
  return { add(p) { const k = key(floor(p[0] / CELL), floor(p[1] / CELL)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); widest = max(widest, p[2]); },
    free([x, z, r, low, top], touch = 0.88) { const R = r + widest; for (let i = floor((x - R) / CELL); i <= floor((x + R) / CELL); i++) for (let j = floor((z - R) / CELL); j <= floor((z + R) / CELL); j++) for (const q of cells.get(key(i, j)) || []) if (low < q[4] && top > q[3] && hypot(x - q[0], z - q[1]) < (r + q[2]) * touch) return false; return true; } };
}
export const pillars = ([x, y, z, turn, size, kind], sizes) => { const m = sizes[kind], c = cos(turn), s = sin(turn); return [[x, z, 0.35 * size, y, y + m.low * size], [x + (m.x * c + m.z * s) * size, z + (m.z * c - m.x * s) * size, m.r * size, y + m.low * size, y + m.top * size]]; };
// sizes: measured from the shapes. kinds: 0 1 cedars, 2 3 green, 4 red maple, 5 6 cherry
export function placeTrees(road, land, box, from, to, sizes, poles) {
  const r = seeded(11), room = makeRoom(), cherry = [], close = [], away = [], bushes = [];
  poles.forEach((p, i) => { room.add([p.p[0], p.p[2], 0.35, p.p[1] - 1, p.p[1] + POLE]); if (p.chain) for (let f = 0; f <= 1; f += 0.08) { const w = wire(poles[i - 1], p, 0, f); room.add([w[0], w[2], 1, w[1] - 0.5, w[1] + 0.6]); } });
  function fits(t, L) { const [trunk, crown] = pillars(t, sizes), [x, z, R, low, top] = crown; if (!room.free(crown) || !room.free(trunk, 1)) return false; if (!L) return true;
    for (const l of L.length ? land.legs(x, z) : []) { if (l.e > R) continue; const up = road.val(road.y, l.s); if (top > up - 0.2 && (low < up + 2.6 || l.e < R - 4)) return false; } // over the edge of the road only high up, and not to its middle
    for (let k = 0; k < 6; k++) if (land.height(x + cos(k * PI / 3) * R * 0.75, z + sin(k * PI / 3) * R * 0.75) > low + (top - low) * 0.22) return false; return true; } // not into the hill
  const grow = (list, t, L) => { if (!fits(t, L)) return false; list.push(t); for (const p of pillars(t, sizes)) room.add(p); return true; };
  // cherry trees in groups along the road; their crowns lean over it
  for (const side of [1, -1]) for (let s = from + 6; s < to - 6; s += 1.5) { if (noise(s * 0.011 + (side > 0 ? 0 : 40), 3.3) < 0.4 || side > 0 && s < PARK.s1 + 7) continue; for (let k = 0; k < 3; k++) { const q = road.point(s, side * (road.halfAt(s) + 3.2 + r() * 3)), L = land.legs(q[0], q[2]); if (L.some(l => l.e < 2.9)) continue; const t = road.dir(s); if (grow(cherry, [q[0], land.height(q[0], q[2], true, L) - 0.1, q[2], atan2(t[0], t[1]) + (side > 0 ? 0 : PI) + (r() - 0.5) * 0.7, 0.78 + r() * 0.42, r() < 0.5 ? 5 : 6], L)) break; } }
  // the forest. Many tries in mixed order; where a large tree has no room, a smaller one may have
  const tries = [], W = 640; for (let x = box[0]; x < box[2]; x += 2.8) for (let z = box[1]; z < box[3]; z += 2.8) tries.push([x + r() * 2.8, z + r() * 2.8]); for (let i = tries.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [tries[i], tries[j]] = [tries[j], tries[i]]; }
  const kindAt = (x, z) => { const q = r(); return noise(x * 0.017, z * 0.017) > 0.5 ? (q < 0.55 ? 0 : q < 0.92 ? 1 : 2) : q < 0.44 ? 2 : q < 0.7 ? 3 : q < 0.9 ? 5 : q < 0.93 ? 4 : 0; };
  for (const [x, z] of tries) { const L = land.legs(x, z), e = L.reduce((m, l) => min(m, l.e), 99); if (e < 3.6) continue; const y = land.height(x, z, true, L); let k = kindAt(x, z), size = 0.8 + r() * 0.4; const l = L[0];
    if (l && l.e < 45 && noise(l.s * 0.012 + 7, l.side * 9) > 0.44) { const up = road.val(road.y, l.s); if (y < up - 1 && y + sizes[k].top * size > up + 1.5) { if (y + 6 > up + 2) { if (r() < 0.12) bushes.push([x, z, 1 + r() * 0.8]); continue; } k = r() < 0.6 ? 5 : 3; if (y + sizes[k].top * size > up + 2) k = 5; } } // open places with a view: only what stays below the road
    const list = e < 90 ? close : away, turn = r() * 6.3; if (!grow(list, [x, y - 0.3, z, turn, size, k], L) && !grow(list, [x, y - 0.3, z, turn, 0.6 + r() * 0.18, k], L)) grow(list, [x, y - 0.2, z, turn, 0.36 + r() * 0.16, k], L); } // full size, small, young
  for (let x = box[0] - W; x < box[2] + W; x += 6) for (let z = box[1] - W; z < box[3] + W; z += 6) { const X = x + r() * 6, Z = z + r() * 6; if (X > box[0] && Z > box[1] && X < box[2] && Z < box[3] || r() < 0.4) continue; const L = land.legs(X, Z); if (L.some(l => l.e < 8)) continue; grow(away, [X, land.height(X, Z, true, L) - 0.3, Z, r() * 6.3, 1.1 + r() * 0.55, kindAt(X, Z)]); }
  // bushes beside the road and in the open places: [x, y, z, turn, size, kind]
  const shrubs = [], bush = (x, z, size, kind) => { const L = land.legs(x, z), R = 1.05 * size; if (L.some(l => l.e < R + 1)) return; const y = land.height(x, z, true, L), p = [x, z, R, y, y + 1.1 * size]; if (!room.free(p, 0.85)) return; room.add(p); shrubs.push([x, y - 0.1, z, r() * 6.3, size, kind]); };
  for (const [x, z, size] of bushes) bush(x, z, size, 0); for (const side of [1, -1]) for (let s = from; s < to; s += 0.5) if (r() < 0.16 && !(side > 0 && s < PARK.s1 + 7)) { const q = road.point(s, side * (road.halfAt(s) + 1.8 + r() * 5)); bush(q[0], q[2], 0.55 + r() * 0.7, r() < 0.62 ? 0 : r() < 0.6 ? 1 : 2); }
  return { cherry, close, away, shrubs };
}
