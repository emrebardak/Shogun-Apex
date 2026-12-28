// Everything you see of road and ground: asphalt, gutters, walls, rails, verges, slopes and far mountains, in one material.
import * as THREE from '../../lib/three.module.min.js'; import { pixelate, ID } from '../look/pixel.js'; import { VERGE, noise } from './land.js'; import { TILE, tilesOf } from './places.js';
const { max, min, abs, floor, ceil, hypot } = Math;
export const GRASS = `vec2 grass(vec2 p){ float g = noise(p * 0.3), q = noise(p * 1.1 + 9.0); return vec2(${ID.spring}, 2.7 + (g > 0.6 ? 0.8 : g < 0.36 ? -0.7 : 0.0) + (q > 0.7 ? 0.5 : 0.0)); } // the same for ground and blades, so they melt together`;
const HEADER = `${GRASS}
bool petal(vec2 p, float much){ if (much < 0.02) return false; float w = max(length(dFdx(p)), length(dFdy(p))), c = 0.075 * exp2(max(0.0, ceil(log2(w * 0.8 / 0.075)))); return hash(floor(p / c)) < much * 0.55; }`;
const START = '50.0'; // where the start line of the circuit is, as in data/circuit/road.json
const SEAT = `float kind = vWay.x, u = vWay.y, s = vWay.z, w = vWay.w; vec2 p = vW.xz; float sunny = smoothstep(0.02, 0.2, day);
if (kind < 0.5 || kind > 7.5 && kind < 8.5) { wet = 1.0 - uSnow; // asphalt, kind 8 on the circuit. u: metres from the middle, s: metres along, w: half the width
  float a = abs(u), px = fwidth(u), track = min(abs(a - 1.0), abs(a - 2.7)); st = vec2(${ID.road}, 2.8 - (track < 0.24 ? 0.3 : 0.0)); if (px < 0.03 && hash(floor(vec2(u, s) * 14.0)) > 0.988) st.y += 0.6; // a few light stones
  float cell = floor(s / 17.0), h1 = hash(vec2(cell, 3.0)); if (h1 < 0.4 && w < 9.0) { vec2 q = vec2(u - (h1 * 14.0 - 2.8), mod(s, 17.0) - 5.0); if (abs(q.x) < 1.35 && q.y > 0.0 && q.y < 3.0 + h1 * 16.0) st.y = 2.2; } // mended places
  float run = u - 1.9 - noise(vec2(s * 0.5, 2.0)) * 1.3 - noise(vec2(s * 2.7, 6.0)) * 0.35; if (kind < 0.5 && abs(run) < 0.018 && noise(vec2(s * 0.09, 5.0)) > 0.66 && px < 0.05) st.y -= 1.2; // a long crack here and there
  float worn = noise(vec2(u * 16.0, s * 5.0)); if (w < 9.0) { if (abs(a - w + 0.42) < max(0.075, px * 0.7) && worn > 0.2) st = vec2(${ID.white}, 4.6); if (kind < 0.5 && a < max(0.085, px * 0.7) && worn > 0.17) st = vec2(${ID.yellow}, 3.6); }
  else if (u > 7.5 && u < 13.0 && abs(mod(s, 2.9) - 1.45) < max(0.06, fwidth(s) * 0.6)) st = vec2(${ID.white}, 4.4);
  if (kind > 7.5) { float g = ${START} - s, line = noise(vec2(s * 0.017, 3.0)) * 5.0 - 2.5; if (abs(u - line) < 1.7 && noise(vec2(u * 7.0, s * 0.12)) > 0.66 && int(st.x + 0.5) == int(${ID.road})) st.y -= 0.5; // rubber on the way they all take
    if (g > 1.0 && g < 41.0) { vec2 q = vec2(abs(u - (mod(floor(g / 8.0), 2.0) < 0.5 ? 2.4 : -2.4)), mod(g, 8.0)); if (q.x < 1.3 && abs(q.y - 1.6) < 0.09 || abs(q.x - 1.25) < 0.06 && q.y > 1.6 && q.y < 2.8) st = vec2(${ID.white}, 4.6); } } // places on the grid
  vec3 V = normalize(cameraPosition - vW); float mirror = max(dot(reflect(-V, nw), uSunDir), 0.0); more = (sunny > 0.5 ? 0.645 + floor(pow(mirror, 6.0) * 1.3 + bay()) * 0.17 : 0.34) - (min(day, 1.35) * 0.46 + 0.27 + nw.y * 0.07 + smoothstep(0.12, 0.5, shine) * 0.3); /* one calm tone in the sun, one in the shade; only the shine of the sun is dotted */ if (uWet > 0.5) { st.y -= noise(vec2(u * 0.9, s * 0.22) + 3.0) > 0.5 ? 0.9 : 0.4; if (px < 0.06 && hash(floor(vec2(u, s) * 9.0) + floor(uTime * 11.0) * 3.7) > 0.9965) st = vec2(${ID.white}, 4.0); } /* darker where water stands, and drops that jump */ if (petal(p, vPink * smoothstep(2.6, 0.2, w - a) + vPink * vPink * 0.16)) st = vec2(${ID.sakura}, 4.6);
} else if (kind < 1.5) { st = vec2(${ID.stone}, u < 0.1 || u > 0.42 ? 3.4 : 0.9); if (abs(mod(s, 6.0) - 3.0) < 0.35) st.y = 2.6; if (u > 0.12 && u < 0.4 && petal(p, vPink * 0.9)) st = vec2(${ID.sakura}, 4.0); // gutter
} else if (kind < 2.5) { // wall. u: metres above the road, w: height of the wall here
  float part = hash(vec2(floor(s / 74.0), 8.0)); vec2 q = vec2(s, u) / 0.62, d = vec2(q.x + q.y, q.x - q.y) * 0.72, f = fract(d); float joint = max(0.09, fwidth(d.x) * 0.55);
  if (part < 0.55) { st = vec2(${ID.stone}, 3.25 + floor(hash(floor(d)) * 3.0) * 0.4 - 0.4); if ((f.x < joint || f.y < joint) && joint < 0.45) st.y = 1.7; } else { st = vec2(${ID.stone}, 3.7); if (abs(mod(s, 4.0) - 2.0) < 0.05 || abs(u - 1.25) < 0.035) st.y = 2.0; if (abs(mod(s, 2.0) - 1.0) < 0.07 && abs(u - 0.6) < 0.07) st.y = 0.8; }
  float run = noise(vec2(s * 1.9, u * 0.25)); if (run > 0.66) st.y -= 0.7; float moss = noise(vec2(s * 0.5, u * 1.4)) + smoothstep(0.7, 0.0, w - u) * 0.3; if (moss > 0.86) st = vec2(${ID.moss}, moss > 1.02 ? 3.1 : 2.5); more += sunny * 0.06;
} else if (kind < 3.5) { st = vec2(${ID.stone}, 4.2); if (noise(p * 1.4) > 0.55) st = vec2(${ID.moss}, 3.2); more += sunny * 0.08; if (petal(p, vPink)) st = vec2(${ID.sakura}, 4.6);
} else if (kind < 4.5) { // ground. u: metres outside the edge of the road
  st = grass(p); st.y += gust(p) * 0.9; float wild = noise(p * 0.22 + 4.0); if (u < 0.5 + wild * 0.5) st = vec2(${ID.sand}, 1.9 + (noise(p * 3.0) > 0.6 ? 0.5 : 0.0)); more += sunny * 0.1;
  if (u > 5.0 + wild * 7.0) { st = vec2(${ID.bark}, wild > 0.55 ? 2.5 : 2.0); if (noise(p * 0.8) > 0.6) st = vec2(${ID.moss}, 2.3); }
  if (nw.y < 0.74 + wild * 0.08) { float band = noise(vec2(vW.y * 1.5 + wild * 3.0, dot(p, vec2(0.12)))); st = vec2(${ID.stone}, 2.4 + (band > 0.6 ? 0.8 : band < 0.33 ? -0.8 : 0.0)); if (noise(p * 0.5 + vW.y * 0.4) > 0.62) st = vec2(${ID.moss}, 2.7); }
  if (petal(p, vPink * 0.9)) st = vec2(${ID.sakura}, 4.5);
} else if (kind < 5.5) { st = vec2(${ID.white}, 4.3); if (abs(mod(s, 4.0)) < 0.16) st.y = 2.8; if (noise(vec2(s * 2.1, u * 22.0)) > 0.86) st = vec2(${ID.clay}, 3.4); more += sunny * 0.05; // rail
} else if (kind > 9.5) { // tyres in front of the rail. u: metres up its front, then over the top
  vec2 q = vec2(s / 0.62, u / 0.3), f = fract(q); float big = floor(q.x), far = smoothstep(0.25, 0.6, fwidth(q.x)); bool white = mod(floor(s / 3.1), 2.0) < 0.5; st = vec2(${ID.dark}, 1.9 + (hash(vec2(big, floor(q.y))) > 0.6 ? 0.5 : 0.0) + (f.y > 0.62 ? 0.9 : 0.0));
  if (u > 0.6) st = white ? vec2(${ID.white}, 4.2) : vec2(${ID.red}, 2.9); if (far < 0.5 && f.x < 0.12) st.y -= 1.3; if (far < 0.5 && f.y < 0.12 && u < 0.92) st.y -= 0.9; if (u > 0.93 && far < 0.5 && length(vec2(f.x - 0.5, (u - 1.12) / 0.4)) < 0.24) st = vec2(${ID.dark}, 0.8);
} else if (kind > 8.5) { bool light = mod(floor(s / 1.6), 2.0) < 0.5; st = light ? vec2(${ID.white}, 4.5) : vec2(${ID.red}, 3.0); if (noise(vec2(s * 0.4, u * 5.0)) > 0.64) st.y -= 0.9; more += sunny * 0.05; // kerb
} else { // far forest: crowns as spots, light on the side of the sun
  float L = length(cameraPosition - vW), k = L < 900.0 ? 0.11 : L < 2600.0 ? 0.045 : 0.016; vec2 q = p * k, o = normalize(uSunDir.xz) * 0.35; float n = noise(q), l = noise(q + o) * 0.6 + noise((q + o) * 2.1) * 0.4 - n * 0.6 - noise(q * 2.1) * 0.4, sort = noise(p * 0.006) + noise(p * 0.05) * 0.35;
  st = sort > 0.86 ? vec2(${ID.spring}, 2.6) : vec2(${ID.cedar}, 2.5); if (L > 900.0 && noise(p * 0.03 + 30.0) > 0.8) st = vec2(${ID.sakura}, 3.0); st.y -= clamp(l * 5.0, -1.0, 1.0); }`;
// Winter. kind 7: the bank that the plough leaves at the edge of the road
const SNOWED = `float big = noise(p * 0.55), small = noise(p * 3.1), soft_ = 3.3 + (big > 0.6 ? 0.3 : big < 0.36 ? -0.3 : 0.0); vec2 white = vec2(${ID.snow}, soft_ + (small > 0.7 ? 0.25 : 0.0));
if (kind < 0.5) { more = 0.0; float a = abs(u), px = fwidth(u), way = (noise(vec2(s * 0.05, u > 0.0 ? 3.0 : 9.0)) - 0.5) * 0.7, rut = min(abs(a - 1.05 - way), abs(a - 2.75 - way)), wide = 0.26 + 0.2 * noise(vec2(s * 0.3, u > 0.0 ? 5.0 : 1.0)); st = white;
  if (w < 9.0 && rut < wide) { st.y = 2.75 - (noise(vec2(u * 11.0, s * 0.3)) > 0.58 ? 0.5 : 0.0); if (noise(vec2(u * 1.4, s * 0.09) + 20.0) + (noise(vec2(u * 9.0, s * 1.3)) - 0.5) * 0.3 - rut / wide * 0.16 > 0.74) st = vec2(${ID.road}, 3.1); } // tracks of other cars, pressed to ice, here and there down to the asphalt
  else if (w < 9.0 && a < max(0.085, px * 0.7) && noise(vec2(s * 0.16, 4.0)) + (noise(vec2(u * 14.0, s * 2.6)) - 0.5) * 0.5 > 0.64) st = vec2(${ID.yellow}, 3.0); // the middle line looks out in a few places
} else if (kind < 1.5) st = vec2(${ID.snow}, 3.0);
else if (kind < 2.5) { if (u > w - 0.1 - big * 0.25) st = white; else st.y -= 0.3; }
else if (kind < 3.5) st = white;
else if (kind < 4.5) { more = 0.0; if (nw.y + (small - 0.5) * 0.3 > 0.66) st = white; else st.y -= 0.3; }
else if (kind < 5.5) { if (u > 0.29) st = vec2(${ID.snow}, 3.4); }
else if (kind > 9.5) { if (u > 0.86 - big * 0.12) st = white; } // tyres: snow on the top
else if (kind > 8.5) { if (big * 0.6 + small * 0.4 > 0.64) st = white; } // the kerbs still show where the bends are
else if (kind > 7.5) { more = 0.0; float a = abs(u), px = fwidth(u), line = noise(vec2(s * 0.017, 3.0)) * 5.0 - 2.5, way = min(min(abs(u - line), abs(u - line - 1.6)), min(abs(u - line * 0.6 + 1.9), abs(u - line * 0.6 + 0.4))), wide = 0.3 + 0.35 * noise(vec2(s * 0.12, u > line ? 5.0 : 1.0)); st = vec2(${ID.snow}, 2.45 + (small > 0.68 ? 0.2 : 0.0)); // the circuit: pressed snow, darker than the grass beside it
  if (way < wide) { st.y = 2.0 - (noise(vec2(u * 11.0, s * 0.3)) > 0.58 ? 0.4 : 0.0); if (noise(vec2(u * 1.4, s * 0.06) + 20.0) + (noise(vec2(u * 9.0, s * 1.3)) - 0.5) * 0.3 - way / wide * 0.16 > 0.62) st = vec2(${ID.road}, 3.1); } }
else if (kind < 6.5) { float L = length(cameraPosition - vW), k = L < 900.0 ? 0.16 : L < 2600.0 ? 0.06 : 0.02; if (int(st.x + 0.5) != int(${ID.cedar})) st = vec2(${ID.snow}, 2.7); if (noise(p * k + 5.0) + noise(p * k * 2.3) * 0.5 > 0.72) st = vec2(${ID.snow}, 3.1); }
else { more = 0.0; st = vec2(${ID.snow}, 3.35 + (small > 0.62 ? 0.4 : small < 0.3 ? -0.45 : 0.0)); }
if (kind < 4.5 && sunny > 0.5 && uWet < 0.5 && length(vW - cameraPosition) < 22.0 && hash(floor(p * 13.0)) > 0.996) st.y = 5.5; // a few grains shine in the sun`;
export const streetMaterial = (side = THREE.DoubleSide) => pixelate(new THREE.MeshStandardMaterial({ side, shadowSide: THREE.DoubleSide }), { vary: 'attribute vec4 way; attribute float pink; varying vec4 vWay; varying float vPink;', bend: 'vWay = way; vPink = pink;', head: HEADER, seat: SEAT, snow: SNOWED });

export class Pile { // many strips in one mesh
  p = []; n = []; w = []; k = []; i = [];
  strip(rows, way, pinkAt, flip) { // rows of points; way(row, column) gives the four numbers for the shader
    const W = rows[0].length, first = this.p.length / 3, v = rows.flat(), nor = v.map(() => [0, 0, 0]); for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < W - 1; b++) { const q = a * W + b, t = flip ? [q, q + W, q + 1, q + 1, q + W, q + W + 1] : [q, q + 1, q + W, q + W, q + 1, q + W + 1];
      for (let j = 0; j < 6; j += 3) { const [A, B, C] = [v[t[j]], v[t[j + 1]], v[t[j + 2]]], x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], X = C[0] - A[0], Y = C[1] - A[1], Z = C[2] - A[2], c = [y * Z - z * Y, z * X - x * Z, x * Y - y * X]; for (let m = 0; m < 3; m++) { const o = nor[t[j + m]]; o[0] += c[0]; o[1] += c[1]; o[2] += c[2]; this.i.push(first + t[j + m]); } } }
    rows.forEach((r, a) => r.forEach((P, b) => { const o = nor[a * W + b], l = hypot(...o) || 1; this.p.push(...P); this.n.push(o[0] / l, o[1] / l, o[2] / l); this.w.push(...way(a, b)); this.k.push(pinkAt ? pinkAt(P[0], P[2]) : 0); })); }
  mesh(m) { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['way', this.w, 4], ['pink', this.k, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o; }
}
export function makeStreet(scene, road, land, material, pinkAt, from, to, spots) {
  const PARK = road.park, BRIDGE = road.bridge, span = s => s > BRIDGE.s0 && s < BRIDGE.s1, gap = (s, side) => span(s) || spots.some(p => p.gap && p.side === side && abs(p.s - s) < p.gap);
  const PART = 180, posts = [], banks = [], rowsOf = (a, b) => { const r = []; for (let s = a; s <= b + 0.01; s += 2) r.push(min(s, road.length - 0.01)); return r; }, P = (s, side, e, y) => { const h = road.halfAt(s), q = road.point(s, side * (h + e)); q[1] = road.height(s, side * h) + y; return q; };
  for (let a = from; a < to; a += PART) { const S = rowsOf(a, min(to, a + PART)), pile = new Pile(), high = new Pile(), park = S.some(s => s > PARK.s0 - 2 && s < PARK.s1 + 2);
    pile.strip(S.map(s => [-1, -0.5, 0, 0.5, 1].map(k => road.point(s, -k * road.halfAt(s)))), (i, j) => [0, -(j / 2 - 1) * road.halfAt(S[i]), S[i], road.halfAt(S[i])], pinkAt);
    for (const side of [1, -1]) { const W = S.map(s => land.wallAt(s, side)), G = (s, y) => { const q = P(s, side, VERGE, 0); q[1] = land.height(q[0], q[2]) - 0.12; return q; };
      if (side > 0 && park) { if (S[S.length - 1] <= PARK.s1) continue; }
      for (let i = 0; i < S.length; ) { const sort = i => side > 0 && S[i] > PARK.s0 - 1 && S[i] < PARK.s1 + 1 ? 3 : span(S[i]) ? 2 : W[i] > 0.15 && !spots.some(p => p.steps && p.side === side && abs(p.s - S[i]) < p.steps) ? 1 : 0, q = sort(i), wall = q === 1, j0 = i; while (i < S.length && sort(i) === q) i++; const b = min(S.length, i + 1), R = S.slice(j0, b), H = W.slice(j0, b); if (R.length < 2 || q === 3) continue; // stretches with a wall, stretches without, the bridge
        if (q === 2) { high.strip(R.map(s => [[0, 0], [0, 0.22], [0.55, 0.22], [0.55, -1.2], [-2, -1.2], [-6, -1.2]].map(([e, y]) => P(s, side, e, y))), (r, c) => [1, 1, R[r], 0], null, side > 0); continue; }
        if (wall) { const lean = h => 0.5 + h * 0.13; pile.strip(R.map(s => [[0, 0], [0.06, -0.24], [0.44, -0.24], [0.5, 0]].map(([e, y]) => P(s, side, e, y))), (r, c) => [1, [0, 0.1, 0.4, 0.5][c], R[r], 0], pinkAt, side > 0);
          high.strip(R.map((s, r) => [P(s, side, 0.5, -0.02), P(s, side, lean(H[r]), H[r])]), (r, c) => [2, c * H[r], R[r], H[r]], null, side > 0); high.strip(R.map((s, r) => [P(s, side, lean(H[r]), H[r]), P(s, side, lean(H[r]) + 0.34, H[r])]), (r, c) => [3, c, R[r], 0], pinkAt, side > 0);
          pile.strip(R.map((s, r) => [P(s, side, lean(H[r]) + 0.34, H[r] - 0.05), P(s, side, 2.4, H[r]), G(s)]), (r, c) => [4, 1.6 + c, 0, 0], pinkAt, side > 0); }
        else pile.strip(R.map(s => [P(s, side, 0, 0), P(s, side, 0.9, -0.05), P(s, side, 2.4, -0.2), G(s)]), (r, c) => [4, [0, 0.9, 2.4, 3.4][c], 0, 0], pinkAt, side > 0); }
      for (let i = 0; i < S.length - 1; ) { const none = i => W[i] >= 0.9 || gap(S[i], side) || side > 0 && S[i] < PARK.s1 + 1; if (none(i)) { i++; continue; } const j0 = i; while (i < S.length && !none(i)) i++; const R = S.slice(j0, i); if (R.length < 2) continue; high.strip(R.map(s => [[0.5, 0.4], [0.42, 0.47], [0.42, 0.52], [0.5, 0.58], [0.42, 0.64], [0.42, 0.69], [0.5, 0.76]].map(([e, y]) => P(s, side, e, y))), (r, c) => [5, c * 0.06, R[r], 0], null, side > 0); for (const s of R) if (s % 4 < 0.01) posts.push([...P(s, side, 0.6, 0), s]); }
    }
    // banks of snow in front of rail and wall, only there in winter. They get low where the rail has a gap
    const bank = new Pile(), open = (s, side) => { let d = side > 0 ? s - PARK.s1 - 4 : 99; for (const p of spots) if (p.gap && p.side === side) d = min(d, abs(p.s - s) - p.gap); return max(0, min(1, d / 5)); };
    for (const side of [1, -1]) for (let i = 0; i < S.length - 1; ) { if (open(S[i], side) <= 0) { i++; continue; } const j0 = max(0, i - 1); while (i < S.length && open(S[i], side) > 0) i++; const R = S.slice(j0, min(S.length, i + 1)); if (R.length < 2) continue;
      bank.strip(R.map(s => { const h = open(s, side) * (0.3 + 0.2 * noise(s * 0.13, side * 7 + 20) + 0.12 * noise(s * 0.45, side * 3 + 50)), far = 0.12 * noise(s * 0.3, side * 5 + 80); return [[-0.75 - far, 0], [-0.45 - far, 0.16], [-0.12, 0.6], [0.2, 0.92], [0.45, 1], [0.85, 0.75], [1.3, -0.3]].map(([e, k]) => P(s, side, e, k * h - (k <= 0 ? 0.03 : 0.0) - (h ? 0 : 0.05))); }), () => [7, 0, 0, 0], null, side > 0); }
    if (bank.i.length) { const o = bank.mesh(material); o.visible = false; banks.push(o); scene.add(o); }
    if (park) { const R = S.filter(s => s >= PARK.s0 && s <= PARK.s1); if (R.length > 1) pile.strip(R.map(s => [PARK.d + 1, 30, 20, 10, road.halfAt(s)].map(d => { const q = road.point(s, d); q[1] = road.val(road.y, s) - (d < 6 ? 0 : 0.0); return q; })), (r, c) => [0, [PARK.d + 1, 30, 20, 10, 4][c], R[r], 40], pinkAt); }
    scene.add(pile.mesh(material)); if (high.i.length) { const o = high.mesh(material); o.castShadow = true; scene.add(o); } }
  return { posts, banks };
}
// The ground: fine squares beside the road, larger ones behind, the real mountains to the horizon
export function makeGround(scene, road, land, material, ground, box) {
  const patch = (pile, x0, z0, n, c, kind, h, skip, out = () => 0, pink = () => 0) => { const M = n + 3, H = [], at = (i, j) => H[j * M + i], first = pile.p.length / 3; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H.push(h(x0 + (i - 1) * c, z0 + (j - 1) * c, j * M + i)); // one ring more on each side: for the light, and as a skirt that closes gaps
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const I = max(1, min(n + 1, i)), J = max(1, min(n + 1, j)), k = J * M + I, x = x0 + (I - 1) * c, z = z0 + (J - 1) * c, nx = at(I - 1, J) - at(I + 1, J), nz = at(I, J - 1) - at(I, J + 1), l = hypot(nx, 2 * c, nz); pile.p.push(x, at(I, J) - (i !== I || j !== J ? c * 0.9 : 0), z); pile.n.push(nx / l, 2 * c / l, nz / l); pile.w.push(kind, out(k), 0, 0); pile.k.push(pink(k)); }
    for (let j = 0; j < M - 1; j++) for (let i = 0; i < M - 1; i++) { if (skip?.(x0 + (i - 0.5) * c, z0 + (j - 0.5) * c)) continue; const q = first + j * M + i; pile.i.push(q, q + M, q + 1, q + 1, q + M, q + M + 1); } };
  const tiles = new Set(), parts = new Map(), BIG = 5; let from = 0; for (const { i, j, c } of tilesOf(road, box)) { const n = TILE / c, k0 = from, part = `${floor(i / BIG)},${floor(j / BIG)}`; if (!parts.has(part)) parts.set(part, new Pile()); const pile = parts.get(part); from += (n + 3) ** 2; patch(pile, i * TILE, j * TILE, n, c, 4, (x, z, k) => ground.high(k0 + k), null, k => ground.out(k0 + k), k => c < 2 ? ground.pink(k0 + k) : 0); tiles.add(`${i},${j}`); }
  for (const pile of parts.values()) { const o = pile.mesh(material); o.castShadow = true; scene.add(o); }
  const covered = (x, z) => tiles.has(`${floor(x / TILE)},${floor(z / TILE)}`), N = land.near, B = 480; for (let x = -880; x < 2560; x += B) for (let z = -2880; z < 880; z += B) { const n = min(B, 2560 - x) / 20, pile = new Pile(); patch(pile, x, z, B / 20, 20, 6, (a, b) => land.raw(a, b) + (tiles.has(`${floor(a / TILE)},${floor(b / TILE)}`) ? 0 : 4), covered); scene.add(pile.mesh(material)); }
  const F = land.far, wide = F.step * 2; for (let x = 0; x < 11; x += 2) for (let z = 0; z < 11; z += 2) { const pile = new Pile(); patch(pile, F.x0 + x * 10 * wide, F.z0 + z * 10 * wide, 20, wide, 6, (a, b) => land.raw(a, b) - (land.inNear(a, b) ? 25 : 0), (a, b) => a > -700 && a < 2300 && b > -2700 && b < 700); scene.add(pile.mesh(material)); }
}
