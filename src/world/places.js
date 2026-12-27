// Where trees, bushes and poles stand, so that nothing grows into anything else. No graphics in here.
import { noise, seeded } from './land.js'; import { PARK } from '../rules/road.js';
const { sin, cos, PI, max, min, floor, hypot, atan2 } = Math;
export const POLE = 11.4; // height of the poles: their wires hang above the cherry trees
export function polesOf(road, land, from, to, spots) { // poles on the side of the hill, about every 31 m. chain: false where the wires stop
  const out = []; let old = null; for (let k = from + 12; k < to - 5; k += 31) { let s = k; while (s < k + 14 && !isClear(spots, ...[1, -1].flatMap(d => { const q = road.point(s, d * (road.halfAt(s) + 2.9)); return d === (land.wallAt(s, 1) >= land.wallAt(s, -1) ? 1 : -1) ? [q[0], q[2]] : []; }), 0.5)) s += 2; const hill = land.wallAt(s, 1) >= land.wallAt(s, -1) ? 1 : -1, side = old && land.wallAt(s, hill) < 0.6 ? old.side : hill, q = road.point(s, side * (road.halfAt(s) + 2.9)), p = [q[0], land.height(q[0], q[2]), q[2]], t = road.dir(s); if (land.outside(p[0], p[2]) < 2.4) { old = null; continue; } const now = { side, p, a: atan2(t[0], t[1]), chain: !!old && hypot(p[0] - old.p[0], p[2] - old.p[2]) < 40 }; now.s = s; out.push(now); old = now; }
  return out; }
export const lampOf = p => { const t = p.a + (p.side > 0 ? PI : 0); return { x: p.p[0] + cos(t) * 1.9, y: p.p[1] + 6.3, z: p.p[2] - sin(t) * 1.9, turn: t }; }, hasLamp = i => i % 3 === 1; // a street lamp on every third pole, over the edge of the road
export const wire = (a, b, x, f) => { const e = q => [q.p[0] + cos(q.a) * x, q.p[1] + POLE - 0.45, q.p[2] - sin(q.a) * x], A = e(a), B = e(b); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - 3.6 * f * (1 - f), A[2] + (B[2] - A[2]) * f]; };
// 1. SPECIAL PLACES. clear: [metres along the road, metres outside its edge, radius] where nothing grows. gap: so far to both sides there is no rail. open: so far to both sides nothing stands in the view
export const SPOTS = [
  { name: 'tower', s: 44, side: -1, clear: [[0, 10, 6], [0, 5, 4]] },
  { name: 'view', s: 2660, side: -1, clear: [[0, 4, 6], [-7, 4, 5], [7, 4, 5], [0, 9, 6], [0, 15, 5]], gap: 9, open: 40 },
  { name: 'falls', s: 5232, side: 1, clear: [[0, 3, 5], [0, 8, 6], [0, 13, 4.5], [0, 18, 3]], open: 0 },
  { name: 'outlet', s: 5232, side: -1, clear: [[0, 2, 2], [0, 6, 2], [0, 10, 2], [0, 14, 2.2]] },
  { name: 'truck', s: 5505, side: 1, clear: [[0, 2.5, 4]], gap: 5 },
  { name: 'bus', s: 5680, side: -1, clear: [[0, 3.5, 5], [5.5, 3, 3], [-5.5, 3, 3]], gap: 7 },
  { name: 'shrine', s: 5830, side: 1, clear: [[0, 3, 4], [0, 8, 3], [0, 12, 3], [0, 16, 3], [0, 21, 5]], gap: 2.6 },
  { name: 'bridge', s: 7287, side: 1, clear: [[0, 3, 9], [0, 14, 7], [0, 24, 5]], gap: 11 }, { name: 'bridge2', s: 7287, side: -1, clear: [[0, 3, 9], [0, 14, 6], [0, 24, 5]], gap: 11 },
  { name: 'inns', s: 7702, side: 1, clear: [[-18, 9, 9], [-6, 9, 9], [6, 9, 9], [18, 9, 9], [30, 9, 9], [40, 9, 9], [0, 20, 9], [20, 20, 9]], gap: 45 },
  { name: 'steps', s: 7702, side: -1, clear: [[0, 3, 4], [0, 8, 4], [0, 14, 4], [0, 20, 4], [0, 26, 5]], gap: 3, open: 0, steps: 3 }];
// small things that need a flat place without a wall: the nearest one is searched
const SMALL = [['torii', 150], ['jizo', 860], ['bus2', 1450], ['jizo', 2050], ['drinks', 3300], ['jizo', 3900], ['jizo', 4790], ['jizo', 6250], ['drinks', 6700], ['jizo', 7150]];
export function spotsOf(road, land) {
  const flat = (s, side) => land.wallAt(s, side) < 0.1 && [2, 4, 6].every(e => { const q = road.point(s, side * (road.halfAt(s) + e)); return Math.abs(land.height(q[0], q[2]) - road.val(road.y, s)) < 0.9; }) && [-4, 4].every(a => land.wallAt(s + a, side) < 0.1);
  const out = SPOTS.map(p => ({ ...p })); for (const [name, s0] of SMALL) search: for (let k = 0; k < 260; k += 2) for (const s of [s0 + k, s0 - k]) for (const side of [1, -1]) if (flat(s, side) && !out.some(o => Math.abs(o.s - s) < 30)) { const big = /bus|drinks/.test(name); out.push({ name, s, side, clear: big ? [[0, 3.2, 4.5], [5, 3, 2.5], [-5, 3, 2.5]] : name === 'torii' ? [[0, 3, 3.5], [0, 7, 3]] : [[0, 2.6, 2.6]], gap: big ? 6 : 2 }); break search; }
  for (const p of out) p.clear = p.clear.map(([a, e, r]) => { const q = road.point(p.s + a, p.side * (road.halfAt(p.s + a) + e)); return [q[0], q[2], r]; });
  for (const p of out) if (/^bridge/.test(p.name)) { p.path = streamOf(road, land, p.s, p.side, p.side < 0 ? 114 : 108); p.path.forEach(([x, z], i) => { if (i % 2 === 0 && i > 12) p.clear.push([x, z, i < (p.side < 0 ? 46 : 22) ? 3 : 2, i < (p.side < 0 ? 46 : 22) ? 1e4 : land.height(x, z) + 3.4]); }); } // open sky over the part you see from the bridge, then the trees close over it
  return out; }
// a stream that leaves the road and follows the bottom of its valley: [x, z] every 1.5 m
export function streamOf(road, land, s, side, long) { let [x, , z] = road.point(s, side * road.halfAt(s)); const t = road.dir(s), out = [[x, z]]; let a = atan2(-t[0] * side, t[1] * side); for (let d = 0; d < long; d += 1.5) { let best = 1e9, to = a; for (let q = -0.5; q < 0.51; q += 0.1) { const h = land.height(x + cos(a + q) * 9, z + sin(a + q) * 9) + Math.abs(q) * 0.6; if (h < best) { best = h; to = a + q; } } a += (to - a) * 0.28; x += cos(a) * 1.5; z += sin(a) * 1.5; out.push([x, z]); } return out; }
export const isClear = (spots, x, z, m = 0) => !spots.some(p => p.clear.some(c => hypot(c[0] - x, c[1] - z) < c[2] + m));
export const boxOf = road => { const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < road.N; i++) { b[0] = min(b[0], road.x[i] - 90); b[1] = min(b[1], road.z[i] - 90); b[2] = max(b[2], road.x[i] + 90); b[3] = max(b[3], road.z[i] + 90); } return b; };

// Everything that takes room is a round pillar: middle x z, radius, from height, to height. A tree is two of them, trunk and crown
export function makeRoom() {
  const CELL = 8, cells = new Map(), key = (i, j) => i * 65536 + j; let widest = 1;
  return { add(p) { const k = key(floor(p[0] / CELL), floor(p[1] / CELL)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); widest = max(widest, p[2]); },
    free([x, z, r, low, top], touch = 0.88) { const R = r + widest; for (let i = floor((x - R) / CELL); i <= floor((x + R) / CELL); i++) for (let j = floor((z - R) / CELL); j <= floor((z + R) / CELL); j++) for (const q of cells.get(key(i, j)) || []) if (low < q[4] && top > q[3] && hypot(x - q[0], z - q[1]) < (r + q[2]) * touch) return false; return true; } };
}
export const pillars = ([x, y, z, turn, size, kind], sizes) => { const m = sizes[kind], c = cos(turn), s = sin(turn); return [[x, z, 0.35 * size, y, y + m.low * size], [x + (m.x * c + m.z * s) * size, z + (m.z * c - m.x * s) * size, m.r * size, y + m.low * size, y + m.top * size]]; };
// sizes: measured from the shapes. kinds: 0 1 cedars, 2 3 green, 4 red maple, 5 6 cherry
export function placeTrees(road, land, box, from, to, sizes, poles, spots) {
  const marks = []; for (let s = 0; s < road.length; s += 30) { const q = road.point(s); marks.push([q[0], q[2], s]); } const nearest = (x, z) => { let d = 1e9, s = 0; for (const m of marks) { const q = (m[0] - x) ** 2 + (m[1] - z) ** 2; if (q < d) { d = q; s = m[2]; } } return [Math.sqrt(d), s]; };
  const part = s => s < 2600 ? 0 : s < 4900 ? 1 : s < 5800 ? 2 : 3; // the pass, the view, the hairpins, down to Ikaho
  const r = seeded(11), room = makeRoom(), cherry = [], close = [], away = [], bushes = [];
  for (const p of spots) for (const [x, z, R, top = 1e4] of p.clear) room.add([x, z, R, -1e4, top]); poles.forEach((p, i) => { room.add([p.p[0], p.p[2], 0.35, p.p[1] - 1, p.p[1] + POLE]); if (hasLamp(i)) { const l = lampOf(p); room.add([l.x, l.z, 0.9, l.y - 1.2, l.y + 0.7]); } if (p.chain) for (let f = 0; f <= 1; f += 0.08) { const w = wire(poles[i - 1], p, 0, f); room.add([w[0], w[2], 1, w[1] - 0.5, w[1] + 0.6]); } });
  function fits(t, L) { const [trunk, crown] = pillars(t, sizes), [x, z, R, low, top] = crown; if (!room.free(crown) || !room.free(trunk, 1)) return false; if (!L) return true;
    for (const l of L.length ? land.legs(x, z) : []) { if (l.e > R) continue; const up = road.val(road.y, l.s); if (top > up - 0.2 && (low < up + 2.6 || l.e < R - 4)) return false; } // over the edge of the road only high up, and not to its middle
    for (let k = 0; k < 6; k++) if (land.height(x + cos(k * PI / 3) * R * 0.75, z + sin(k * PI / 3) * R * 0.75) > low + (top - low) * 0.22) return false; return true; } // not into the hill
  const grow = (list, t, L) => { if (!fits(t, L)) return false; list.push(t); for (const p of pillars(t, sizes)) room.add(p); return true; };
  // cherry trees in groups along the road; their crowns lean over it
  for (const side of [1, -1]) for (let s = from + 6; s < to - 6; s += 1.5) { if (noise(s * 0.011 + (side > 0 ? 0 : 40), 3.3) < [0.5, 0.43, 0.4, 0.36][part(s)] || side > 0 && s < PARK.s1 + 7 || spots.some(p => p.open && p.side === side && Math.abs(p.s - s) < p.open)) continue; for (let k = 0; k < 3; k++) { const q = road.point(s, side * (road.halfAt(s) + 3.2 + r() * 3)), L = land.legs(q[0], q[2]); if (L.some(l => l.e < 2.9)) continue; const t = road.dir(s); if (grow(cherry, [q[0], land.height(q[0], q[2], true, L) - 0.1, q[2], atan2(t[0], t[1]) + (side > 0 ? 0 : PI) + (r() - 0.5) * 0.7, 0.78 + r() * 0.42, r() < 0.5 ? 5 : 6], L)) break; } }
  // the forest. Many tries in mixed order; where a large tree has no room, a smaller one may have
  const tries = [], W = 640, T = 28, tiles = new Set(); for (const [x, z] of marks) for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (hypot(i, j) < 4.6) tiles.add(floor(x / T) + i + ',' + (floor(z / T) + j)); for (const k of tiles) { const [i, j] = k.split(',').map(Number); for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) tries.push([i * T + (a + r()) * 2.8, j * T + (b + r()) * 2.8]); } for (let i = tries.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [tries[i], tries[j]] = [tries[j], tries[i]]; }
  const kindAt = (x, z, s) => { const q = r(), k = part(s), pink = [0.8, 0.87, 0.9, 0.93][k]; return noise(x * 0.017, z * 0.017) > [0.42, 0.5, 0.5, 0.54][k] ? (q < 0.55 ? 0 : q < 0.92 ? 1 : 2) : q < 0.44 ? 2 : q < 0.7 ? 3 : q < pink ? 5 : q < pink + 0.03 ? 4 : q < 0.96 ? 2 : 0; };
  for (const [x, z] of tries) { const L = land.legs(x, z), e = L.reduce((m, l) => min(m, l.e), 99); if (e < 3.6) continue; const y = land.height(x, z, true, L); let k = kindAt(x, z, L[0]?.s ?? nearest(x, z)[1]), size = 0.8 + r() * 0.4; const l = L[0];
    if (l && l.e < 45 && (noise(l.s * 0.012 + 7, l.side * 9) > (part(l.s) === 1 ? 0.33 : 0.44) || spots.some(p => p.open && p.side === l.side && Math.abs(p.s - l.s) < p.open))) { const up = road.val(road.y, l.s); if (y < up - 1 && y + sizes[k].top * size > up + 1.5) { if (y + 6 > up + 2) { if (r() < 0.12) bushes.push([x, z, 1 + r() * 0.8]); continue; } k = r() < 0.6 ? 5 : 3; if (y + sizes[k].top * size > up + 2) k = 5; } } // open places with a view: only what stays below the road
    const list = e < 90 ? close : away, turn = r() * 6.3; if (!grow(list, [x, y - 0.3, z, turn, size, k], L) && !grow(list, [x, y - 0.3, z, turn, 0.6 + r() * 0.18, k], L)) grow(list, [x, y - 0.2, z, turn, 0.36 + r() * 0.16, k], L); } // full size, small, young
  for (let x = box[0] - W; x < box[2] + W; x += 6) for (let z = box[1] - W; z < box[3] + W; z += 6) { const X = x + r() * 6, Z = z + r() * 6; if (tiles.has(floor(X / T) + ',' + floor(Z / T)) || r() < 0.3) continue; const [d, s] = nearest(X, Z); if (d > 680 || r() * 900 < d - 200) continue; const L = land.legs(X, Z); if (L.some(l => l.e < 8)) continue; grow(away, [X, land.height(X, Z, true, L) - 0.3, Z, r() * 6.3, 1.05 + r() * 0.55, kindAt(X, Z, s)]); }
  // bushes beside the road and in the open places: [x, y, z, turn, size, kind]
  const shrubs = [], bush = (x, z, size, kind) => { const L = land.legs(x, z), R = 1.05 * size; if (L.some(l => l.e < R + 1)) return; const y = land.height(x, z, true, L), p = [x, z, R, y, y + 1.1 * size]; if (!room.free(p, 0.85)) return; room.add(p); shrubs.push([x, y - 0.1, z, r() * 6.3, size, kind]); };
  for (const [x, z, size] of bushes) bush(x, z, size, 0); for (const side of [1, -1]) for (let s = from; s < to; s += 0.5) if (r() < 0.16 && !(side > 0 && s < PARK.s1 + 7)) { const q = road.point(s, side * (road.halfAt(s) + 1.8 + r() * 5)); bush(q[0], q[2], 0.55 + r() * 0.7, r() < 0.62 ? 0 : r() < 0.6 ? 1 : 2); }
  // grass and flowers
  const grass = [], park = s => s < PARK.s1 + 7; for (const side of [1, -1]) for (let s = from; s < to; s += 0.5) { if (side > 0 && park(s)) continue; const wall = land.wallAt(s, side) > 0.15; for (let k = 0; k < 7; k++) { const e = (wall ? 1.15 : 0.75) + r() ** 1.6 * 7; if (e > 4 && r() < 0.35) continue; const q = road.point(s + r() * 0.5, side * (road.halfAt(s) + e)); if (!isClear(spots, q[0], q[2])) continue; const L = land.legs(q[0], q[2]); if (L.reduce((m, l) => min(m, l.e), 99) < e - 0.4) continue; const f = noise(q[0] * 0.12, q[2] * 0.12); grass.push([q[0], land.height(q[0], q[2], true, L), q[2], r() * 6.3, 0.75 + r() * 0.6, f > 0.66 && r() < 0.4 ? (noise(q[0] * 0.03, q[2] * 0.03) > 0.5 ? 2 : 3) : r() < 0.5 ? 0 : 1]); } }
  return { cherry, close, away, shrubs, grass };
}
export function pinkOf(cherry) { // how close the next cherry tree is: that much petals lie there
  const grid = new Map(), key = (x, z) => floor(x / 8) * 65536 + floor(z / 8); for (const t of cherry) { const k = key(t[0], t[2]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); }
  return (x, z) => { let b = 0; for (let i = -8; i <= 8; i += 8) for (let j = -8; j <= 8; j += 8) for (const t of grid.get(key(x + i, z + j)) || []) b = max(b, 1 - hypot(t[0] - x, t[2] - z) / 7.5); return b; }; }

// 3. BAKED. All this takes many seconds, so tools/bake-world.mjs does it once and the game reads data/world.bin
export const TILE = 40; export function tilesOf(road, box) { // ground: fine squares at the road, larger ones beside it
  const near = new Map(); for (let i = 0; i < road.N; i++) { const x = floor(road.x[i] / TILE), z = floor(road.z[i] / TILE); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const X = (x + a) * TILE, Z = (z + b) * TILE, d = hypot(max(X - road.x[i], 0, road.x[i] - X - TILE), max(Z - road.z[i], 0, road.z[i] - Z - TILE)), k = `${x + a},${z + b}`; near.set(k, min(near.get(k) ?? 99, d)); } }
  return [...near].map(([k, d]) => { const [i, j] = k.split(',').map(Number); return { i, j, c: d < 9 ? 1.25 : 5 }; }).filter(t => (t.i + 0.5) * TILE > box[0] && (t.j + 0.5) * TILE > box[1] && (t.i + 0.5) * TILE < box[2] && (t.j + 0.5) * TILE < box[3]); }
const X0 = -900, Z0 = -2900, WIDE = 0.055, Y0 = 450, HIGH = 0.015, LISTS = ['cherry', 'close', 'away', 'shrubs', 'grass'];
export function pack(P, tiles, land) {
  const n = LISTS.map(k => P[k].length), all = LISTS.flatMap(k => P[k]), points = tiles.reduce((s, t) => s + (TILE / t.c + 3) ** 2, 0), head = new Uint32Array([...n, points]), a = new Uint16Array(all.length * 3 + points), b = new Uint8Array(all.length * 3 + points * 2), pink = pinkOf(P.cherry), turn = 2 * PI;
  all.forEach((t, i) => { a.set([(t[0] - X0) / WIDE + 0.5, (t[1] - Y0) / HIGH + 0.5, (t[2] - Z0) / WIDE + 0.5], i * 3); b.set([((t[3] % turn + turn) % turn) / turn * 255 + 0.5, t[4] * 140 + 0.5, t[5]], i * 3); }); let p = 0;
  for (const t of tiles) { const M = TILE / t.c + 3; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++, p++) { const x = t.i * TILE + (i - 1) * t.c, z = t.j * TILE + (j - 1) * t.c; a[all.length * 3 + p] = (land.height(x, z, false) - Y0) / HIGH + 0.5; b[all.length * 3 + p * 2] = max(0, min(25, land.outside(x, z))) * 10; b[all.length * 3 + p * 2 + 1] = pink(x, z) * 255; } }
  const out = new Uint8Array(head.byteLength + a.byteLength + b.byteLength); out.set(new Uint8Array(head.buffer)); out.set(new Uint8Array(a.buffer), head.byteLength); out.set(b, head.byteLength + a.byteLength); return out; }
export function unpack(buffer) {
  const head = new Uint32Array(buffer, 0, 6), total = head[0] + head[1] + head[2] + head[3] + head[4], a = new Uint16Array(buffer, 24, total * 3 + head[5]), b = new Uint8Array(buffer, 24 + a.byteLength), P = {}; let i = 0;
  LISTS.forEach((k, q) => { P[k] = Array.from({ length: head[q] }, () => { const o = i++ * 3; return [a[o] * WIDE + X0, a[o + 1] * HIGH + Y0, a[o + 2] * WIDE + Z0, b[o] / 255 * 2 * PI, b[o + 1] / 140, b[o + 2]]; }); });
  return { ...P, ground: { high: k => a[total * 3 + k] * HIGH + Y0, out: k => b[total * 3 + k * 2] / 10, pink: k => b[total * 3 + k * 2 + 1] / 255 } }; }
