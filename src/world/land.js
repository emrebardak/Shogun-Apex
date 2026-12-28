// The shape of the mountain as numbers: real heights far away, pulled to the road close to it. No graphics in here.
const { max, min, abs, floor, hypot, sign } = Math, clamp = (v, a, b) => max(a, min(b, v));
const read = g => ({ ...g, a: new Int16Array(Uint8Array.from(atob(g.b64), c => c.charCodeAt(0)).buffer) });
export const seeded = (n = 1) => () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = floor(x), j = floor(y), s = v => v * v * (3 - 2 * v), u = s(x - i), v = s(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const VERGE = 3.4; // so far from the edge of the road goes the strip that follows the road; then the ground begins

export function makeLand(road, data) {
  const PARK = road.park, BRIDGE = road.bridge, near = read(data.near), far = read(data.far), CELL = 24, cells = new Map(), key = (x, z) => floor(x / CELL) * 4096 + floor(z / CELL);
  const at = (g, x, z) => { const u = clamp((x - g.x0) / g.step, 0, g.w - 1.001), v = clamp((z - g.z0) / g.step, 0, g.h - 1.001), i = u | 0, j = v | 0, k = j * g.w + i, p = u - i, q = v - j, a = g.a; return ((a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + g.w] * (1 - p) + a[k + g.w + 1] * p) * q) / 10; };
  const inNear = (x, z) => x > near.x0 && z > near.z0 && x < near.x0 + near.step * (near.w - 1) && z < near.z0 + near.step * (near.h - 1), raw = (x, z) => inNear(x, z) ? at(near, x, z) : at(far, x, z);
  for (let i = 0; i < road.N; i++) { const k = key(road.x[i], road.z[i]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
  // walls hold back the hill where it rises beside the road: height of the wall for each side, going down to nothing at its ends
  const wall = [road.left, road.right].map((h, k) => { const w = h.map((v, i) => v > 1 && !(k === 0 && i * 2 < PARK.s1 + 8) ? clamp(v * 0.42 + 0.7, 1.3, 3.4) : 0); return w.map((_, i) => { let s = 0; for (let j = -4; j <= 4; j++) s += w[clamp(i + j, 0, w.length - 1)]; return s / 9; }); });
  const wallAt = (s, side) => road.val(wall[side > 0 ? 0 : 1], s), halfOn = (s, side) => side > 0 && road.local(s) > PARK.s0 && road.local(s) < PARK.s1 ? PARK.d : road.halfAt(s);
  function legs(x, z) { // every piece of road close to this place: where on it, and how far outside its edge
    const c = [], out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of cells.get(key(x + a * CELL, z + b * CELL)) || []) c.push([(road.x[i] - x) ** 2 + (road.z[i] - z) ** 2, i]);
    c.sort((p, q) => p[0] - q[0]); for (const [q, i] of c) { if (out.length > 2 || q > 900 && out.length) break; if (out.some(o => road.apart(o.i * road.step, i * road.step) < 14 * road.step)) continue; const f = road.find(x, z, i * road.step), side = sign(f.d) || 1; if (out.some(o => road.apart(o.s, f.s) < 26)) continue; /* the same piece again */ if (road.loop) f.s = (f.s + road.length) % road.length; out.push({ i, s: f.s, d: f.d, side, e: abs(f.d) - halfOn(f.s, side) }); }
    return out;
  }
  const pull = e => { const k = clamp(1 - e / 20, 0, 1), q = max(e - 2.3, 0); return k * k / (q * q * 0.06 + 0.015); };
  // top: the ground you see. Otherwise the ground mesh, which hides under the road and its verge
  function height(x, z, top = true, L = legs(x, z)) {
    let sum = raw(x, z), w = 1; for (const { s, d, side, e } of L) { if (e > 20) continue; const y = side > 0 && halfOn(s, 1) > 12 && !road.loop ? road.val(road.y, s) : road.height(s, clamp(d, -road.halfAt(s), road.halfAt(s))), h = wallAt(s, side), r = e < (top ? 0.7 : 2.3) ? y - (top ? 0 : 0.4) : h > 0.15 ? y + h - 0.04 : y - 0.1 - max(0, e - 1) * 0.08, k = pull(e), b = clamp(min(s - BRIDGE.s0, BRIDGE.s1 - s) / 3 + 1, 0, 1); /* under the bridge: the gorge */ sum += (r * (1 - b) + min(y - 4.2 + abs(s - (BRIDGE.s0 + BRIDGE.s1) / 2) * 0.12, max(raw(x, z), y - 7)) * b) * k; w += k; }
    return sum / w;
  }
  const outside = (x, z) => legs(x, z).reduce((m, l) => min(m, l.e), 99);
  return { near, far, raw, legs, height, outside, wallAt, wall, inNear };
}
