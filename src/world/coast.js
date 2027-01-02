// The grey picture of the coast road: ground, road, barriers, bridge, sea and boxes, to judge the shape by driving. All numbers come from src/rules/coast.js. Only tools/coast.html shows it, the game does not know it yet.
import * as THREE from '../../lib/three.module.min.js'; import { pixelate } from '../look/pixel.js'; import { makeSmoke } from '../look/smoke.js'; import { CELL, BRIDGE } from '../rules/coast.js';
const { max, min, hypot, ceil, floor } = Math, tint = h => new THREE.Color(h).toArray();
const TAR = tint('#5d5868'), LINE = tint('#e6e0dc'), WALL = tint('#a7a0ab'), RAIL = tint('#dcd6d2'), ROCK = tint('#858090'), FLAT = tint('#a29da6'), SHORE = tint('#b9b0a4'), DECK = tint('#8f8995');
export const SKIRT = [0, 1.2, 2.6, 4.5, 7, 10, 14]; // the strips beside the road: metres outside its edge

export function makeCoastWorld(view, coast) {
  const { scene } = view, { road, land, river } = coast, [x0, z0, x1, z1] = coast.box, last = road.N - 1;
  const grey = (o = {}) => pixelate(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, ...o }), { sat: 1.1 }), rock = grey({ flatShading: true }), smooth = grey();
  // Many small faces in one mesh. quad: a b on one side, c d on the other
  const heap = () => { const pos = [], col = [], idx = []; return { pos, quad(a, b, c, d, color) { const n = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) col.push(...color); idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }, add(mat) { if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; } }; };
  const paint = (y, steep) => y < 1.2 ? SHORE : steep > 0.75 ? ROCK : FLAT;

  // 1. The ground: a net of squares in pieces of 160 m, so what is behind you is not drawn. Pieces far below the sea are left out
  const W = (x1 - x0) / CELL + 1, H = (z1 - z0) / CELL + 1, high = new Float32Array(W * H), PIECE = 32; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) high[j * W + i] = land(x0 + i * CELL, z0 + j * CELL, true);
  for (let J = 0; J < H - 1; J += PIECE) for (let I = 0; I < W - 1; I += PIECE) { const h = heap(); for (let j = J; j < min(J + PIECE, H - 1); j++) for (let i = I; i < min(I + PIECE, W - 1); i++) { const k = j * W + i, [a, b, c, d] = [high[k], high[k + 1], high[k + W], high[k + W + 1]], top = max(a, b, c, d); if (top < -3) continue; const x = x0 + i * CELL, z = z0 + j * CELL; h.quad([x, a, z], [x, c, z + CELL], [x + CELL, b, z], [x + CELL, d, z + CELL], paint(top, (top - min(a, b, c, d)) / CELL)); } h.add(rock); }

  // 2. The road, its barriers, and the strips that carry the ground up to its edge. All of them in pieces of 120 m
  const over = i => i * road.step >= BRIDGE[0] && i * road.step < BRIDGE[1];
  for (let from = 0; from < last; from += 60) {
    const h = heap(), g = heap(), to = min(last, from + 60), side = {}; for (const e of [1, -1]) side[e] = Array.from({ length: to - from + 1 }, (_, k) => { const s = (from + k) * road.step, w = road.half[from + k], rim = road.point(s, e * w); return [...SKIRT.map(o => { const p = road.point(s, e * (w + o)), t = o / 7; return [p[0], land(p[0], p[2]) + (rim[1] - road.y[from + k]) * max(0, 1 - t), p[2]]; }), (p => [p[0], land(p[0], p[2]) - 4, p[2]])(road.point(s, e * (w + 15)))]; }); // tilted road: its edge is higher or lower than its middle, the ground follows that for 7 m
    for (let i = from; i < to; i++) { const s = i * 2, t = s + 2, A = road.half[i], B = road.half[i + 1], P = (s, d, up = 0) => { const p = road.point(s, d); p[1] += up; return p; }, dash = i % 6 < 3 ? LINE : TAR;
      for (const [a, b, c] of [[w => w, w => w - 0.2, TAR], [w => w - 0.2, w => w - 0.35, LINE], [w => w - 0.35, () => 0.08, TAR], [() => 0.08, () => -0.08, dash], [() => -0.08, w => 0.35 - w, TAR], [w => 0.35 - w, w => 0.2 - w, LINE], [w => 0.2 - w, w => -w, TAR]]) h.quad(P(s, a(A)), P(t, a(B)), P(s, b(A)), P(t, b(B)), c);
      for (const e of [1, -1]) { const rises = (e > 0 ? road.left : road.right)[i] > 1, tall = rises ? 1.1 : 0.8, c = rises ? WALL : RAIL, [a, b] = [e * A, e * B], [a2, b2] = [e * (A + 0.3), e * (B + 0.3)]; h.quad(P(s, a, -0.2), P(t, b, -0.2), P(s, a, tall), P(t, b, tall), c); h.quad(P(s, a, tall), P(t, b, tall), P(s, a2, tall), P(t, b2, tall), c); h.quad(P(s, a2, tall), P(t, b2, tall), P(s, a2, -0.6), P(t, b2, -0.6), c);
        if (over(i)) { const k = e * (A + 0.4), l = e * (B + 0.4); h.quad(P(s, k, -0.02), P(t, l, -0.02), P(s, k, -1.4), P(t, l, -1.4), DECK); if (e > 0) { h.quad(P(s, k, -1.4), P(t, l, -1.4), P(s, -k, -1.4), P(t, -l, -1.4), DECK); h.quad(P(s, k, -0.03), P(t, l, -0.03), P(s, -k, -0.03), P(t, -l, -0.03), DECK); } continue; }
        const [p, q] = [side[e][i - from], side[e][i - from + 1]]; for (let n = 1; n < p.length; n++) g.quad(p[n - 1], q[n - 1], p[n], q[n], paint(p[n][1], Math.abs(p[n][1] - p[n - 1][1]) / hypot(p[n][0] - p[n - 1][0], p[n][2] - p[n - 1][2]))); } }
    h.add(smooth); g.add(rock);
  }

  // 3. Water: the sea is one flat plane at height 0, the river a strip
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), pixelate(new THREE.MeshStandardMaterial({ color: '#4d7ea3' }), { ink: 'none' })); sea.receiveShadow = true; scene.add(sea);
  { const h = heap(), e = river.map((p, i) => { const a = river[max(0, i - 1)], b = river[min(river.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * 8, nz = -(b[0] - a[0]) / l * 8; return [[p[0] + nx, p[2], p[1] + nz], [p[0] - nx, p[2], p[1] - nz]]; }); for (let i = 1; i < e.length; i++) h.quad(...e[i - 1], ...e[i], tint('#6f9fc0')); h.add(smooth); }

  // 4. Boxes
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), box = (list, color) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), pixelate(new THREE.MeshStandardMaterial({ color, shadowSide: THREE.DoubleSide }), { sat: 1.1 }), list.length); list.forEach((b, i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(b.x, b.y, b.z), Q.setFromAxisAngle(Y, b.turn), new THREE.Vector3(b.w, b.h, b.d)))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); };
  const on = (s, d, o) => { const p = road.point(s, d), t = road.dir(s); return { x: p[0], z: p[2], y: p[1], turn: Math.atan2(t[0], t[1]), ...o }; }, pillars = []; for (let s = BRIDGE[0] + 24; s < BRIDGE[1] - 10; s += 36) for (const d of [3.2, -3.2]) pillars.push(on(s, d, { y: -8, w: 1.6, d: 1.6, h: road.height(s, d) + 6.7 }));
  const ends = BRIDGE.map((s, i) => on(s + (i ? 5 : -5), 0, { y: -6, w: road.halfAt(s) * 2 + 1.4, d: 12, h: road.height(s + (i ? 4 : -10), 0) + 5.4 })); // the bridge lies on a block at each end
  box(coast.houses, '#b3aab0'); box(coast.quays, '#99939f'); box([...pillars, ...ends], '#8f8995'); box([coast.tower, { ...coast.tower, y: coast.tower.y + coast.tower.h, w: 3.4, d: 3.4, h: 4 }], '#e4dfe2');
  // The road ends at a wall: border() in src/game/run.js stops the middle of a car 6.9 m after the beginning and 8.9 m before the end, its nose is 2.1 m further
  box([on(4.5, 0, { w: 2 * road.halfAt(4), h: 1.2, d: 0.4 }), on(road.length - 6.5, 0, { w: 2 * road.halfAt(road.length), h: 1.2, d: 0.4 })], '#c9806a'); box([road.start, road.finish].map(s => { const b = on(s, 0, { w: 2 * road.halfAt(s) - 0.8, h: 0.03, d: 0.8 }); b.y -= 0.01; return b; }), '#f4f2ee');
  return { smoke: makeSmoke(scene), sea };
}
