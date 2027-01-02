// The road as numbers. s: metres from the start of the line, d: metres to the left of its middle. No graphics in here.
export const PARK = { s0: 20, s1: 68, d: 38 }; // the parking area at the top is a wide piece of road on the left side
export const BRIDGE = { s0: 7277, s1: 7297 }; // here the road crosses a small gorge
export const KERB = 0.9; // m, on a circuit
// The pits of the circuit, on the left of its straight, as the owner drew them: a road leaves the track and comes back to it, behind it the building with two tents at its back, and a place to park. s0 s1 d: all the room.
// lane: the middle of the pit road, wide: half its width, ramp: how long it needs to get there and back. end: up to here there is asphalt behind the pit road, then grass. solid: [s from, to, d from, to] of what stands in the way
export const PITS = { s0: -14, s1: 92, d: 40, lane: 13, wide: 3, ramp: 28, end: 73, build: [24, 66, 17.6, 25.6], tents: [31, 52], cars: [-8, 2.4, 24, 35.6], solid: [[17, 63, 7.9, 8.7], [54.1, 56.2, 6.9, 9.3], [24, 66, 17.6, 25.6], [28, 34, 25.6, 31.2], [49, 55, 25.6, 31.2], [-8, 2.4, 24, 35.6]] };
export const pitLane = s => { const P = PITS; if (s < P.s0 || s > P.s1) return null; const k = Math.min(1, (s - P.s0) / P.ramp, (P.s1 - s) / P.ramp); return 1.5 + (P.lane - 1.5) * k * k * (3 - 2 * k); }; // metres to the left of the middle of the track
export const EDGE = { kerb: [[0, 0.004], [0.12, 0.05], [KERB, 0.07], [KERB + 0.06, -0.03]], snow: [[0, 0], [0.25, 0.05], [0.65, 0.08], [1.4, -0.03]], grass: [[0, 0], [0.6, -0.03]] }; // across the edge of a circuit: [metres outside the asphalt, height]
const NOWHERE = { s0: -1e9, s1: -1e9, d: 0 };
// line.park and line.bridge: false for an open road without the parking area and the gorge of Haruna
// line.loop: the road is a closed circuit. s then runs on, lap after lap: the same place is s, s + length, s + 2 length. half is the distance to the barrier; line.track, only on a circuit, half the width of the asphalt
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

export function makeRoad(line, ground) {
  const { x, z, bend, half, tilt, step } = line, { y, left, right } = ground, N = x.length, last = N - 1, loop = !!line.loop, length = (loop ? N : last) * step, park = loop ? PITS : line.park === false ? NOWHERE : PARK, bridge = loop || line.bridge === false ? NOWHERE : BRIDGE, wrap = i => loop ? (i % N + N) % N : i;
  const tan = x.map((_, i) => { const a = loop ? wrap(i - 1) : Math.max(0, i - 1), b = loop ? wrap(i + 1) : Math.min(last, i + 1), l = Math.hypot(x[b] - x[a], z[b] - z[a]); return [(x[b] - x[a]) / l, (z[b] - z[a]) / l]; });
  const place = s => { let f = s / step; if (loop) { f -= N * Math.floor(f / N); if (f >= N) f = 0; } else f = clamp(f, 0, last - 1e-6); const i = f | 0; return [i, loop && i === last ? 0 : i + 1, f - i]; };
  const val = (a, s) => { const [i, j, t] = place(s); return mix(a[i], a[j], t); };
  const dir = s => { const [i, j, t] = place(s), a = tan[i], b = tan[j], tx = mix(a[0], b[0], t), tz = mix(a[1], b[1], t), l = Math.hypot(tx, tz); return [tx / l, tz / l]; };
  const height = (s, d) => val(y, s) - (loop ? clamp(d, -10.4, 10.4) : Math.abs(d) > 12 ? 0 : d) * val(tilt, s);
  const point = (s, d = 0) => { const t = dir(s); return [val(x, s) + t[1] * d, height(s, d), val(z, s) - t[0] * d]; };
  // Where am I? Looks only near the last place: the next leg of a hairpin is just 21 m away
  function find(px, pz, near) {
    let best = Infinity, s = 0, d = 0; const c = Math.round(near / step), a = loop ? c - 12 : Math.max(0, c - 12), b = loop ? c + 12 : Math.min(last - 1, c + 12);
    for (let k = a; k <= b; k++) { const i = wrap(k), j = wrap(k + 1), ux = x[j] - x[i], uz = z[j] - z[i], l2 = ux * ux + uz * uz, t = clamp(((px - x[i]) * ux + (pz - z[i]) * uz) / l2, 0, 1), ex = px - x[i] - ux * t, ez = pz - z[i] - uz * t, q = ex * ex + ez * ez; if (q < best) { best = q; s = (k + t) * step; d = Math.sqrt(q) * Math.sign(ex * uz - ez * ux); } }
    return { s, d };
  }
  const local = s => loop ? s - length * Math.floor(s / length + 0.5) : s; // on a circuit: metres from s = 0, before it below zero
  const paved = (s, d) => { if (Math.abs(d) <= val(line.track, s) + KERB) return true; const u = local(s), c = loop && d > 0 ? pitLane(u) : null; return c !== null && d > c - PITS.wide - 0.4 && (d < c + PITS.wide + 0.4 || u < PITS.end); }; // only on a circuit: no grass here
  // Only on a circuit: where there are kerbs, and how much higher (or lower) than height() the surface is there, so that wheels and tyre marks lie on it. circuit.js draws the same shapes
  const kerb = (s, side) => { if (!loop) return false; let b = 0; for (let a = -12; a <= 12; a += 3) b = Math.max(b, Math.abs(val(line.bend, s + a))); const c = side > 0 ? pitLane(local(s)) : null; return b > 1 / 75 && (c === null || c - PITS.wide > val(line.track, s) + KERB); };
  const ridge = (s, side) => { const u = local(s); return loop && !kerb(s, side) && !(side > 0 && u > PITS.s0 && u < PITS.s1); }; // in winter: snow along the edge
  const bump = (s, d, snow = false) => { if (!loop) return 0; const e = Math.abs(d) - val(line.track, s), side = Math.sign(d); if (e <= 0) return 0; const P = kerb(s, side) ? EDGE.kerb : snow && ridge(s, side) ? EDGE.snow : paved(s, d) && e > KERB ? null : EDGE.grass; if (!P) return 0; const i = P.findIndex(p => p[0] > e); if (i < 0) return P.at(-1)[1]; const [a, h] = P[i - 1], [b, k] = P[i]; return h + (k - h) * (e - a) / (b - a); };
  // The nearest allowed place for something that needs m metres to each side, or null when it is already inside
  function hold(s, d, m) {
    const h = val(half, s) - m, lo = loop ? -Infinity : m + 1, hi = loop ? Infinity : length - m - 1, u = local(s), from = s - u; if (s >= lo && s <= hi && Math.abs(d) <= h) return null;
    const P = park, inside = d > 0 && u >= P.s0 + m && u <= P.s1 - m && d <= P.d - m; if (inside) return null;
    const a = { s: clamp(s, lo, hi), d: clamp(d, -h, h) }, b = { s: from + clamp(u, P.s0 + m, P.s1 - m), d: clamp(d, 0, P.d - m) }, far = q => (q.s - s) ** 2 + (q.d - d) ** 2;
    return d > 0 && far(b) < far(a) ? b : a;
  }
  const slope = s => (val(y, s + 4) - val(y, s - 4)) / 8;
  // how far two places are apart along the road, the short way around on a circuit
  const apart = (a, b) => { const q = Math.abs(a - b); return loop ? Math.min(q % length, length - q % length) : q; };
  return { N, step, length, loop, park, bridge, apart, local, paved, kerb, ridge, bump, end: loop ? Infinity : length - 1, track: line.track, trackAt: s => line.track ? val(line.track, s) : val(half, s), start: line.start, finish: line.finish, x, y, z, half, tilt, bend, left, right, tan, val, dir, height, point, find, hold, slope, bendAt: s => val(bend, s), halfAt: s => val(half, s) };
}
