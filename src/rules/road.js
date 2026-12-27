// The road as numbers. s: metres from the start of the line, d: metres to the left of its middle. No graphics in here.
export const PARK = { s0: 20, s1: 68, d: 38 }; // the parking area at the top is a wide piece of road on the left side
export const BRIDGE = { s0: 7277, s1: 7297 }; // here the road crosses a small gorge
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

export function makeRoad(line, ground) {
  const { x, z, bend, half, tilt, step } = line, { y, left, right } = ground, N = x.length, last = N - 1, length = last * step;
  const tan = x.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(last, i + 1), l = Math.hypot(x[b] - x[a], z[b] - z[a]); return [(x[b] - x[a]) / l, (z[b] - z[a]) / l]; });
  const val = (a, s) => { const f = clamp(s / step, 0, last - 1e-6), i = f | 0; return mix(a[i], a[i + 1], f - i); };
  const dir = s => { const f = clamp(s / step, 0, last - 1e-6), i = f | 0, a = tan[i], b = tan[i + 1], tx = mix(a[0], b[0], f - i), tz = mix(a[1], b[1], f - i), l = Math.hypot(tx, tz); return [tx / l, tz / l]; };
  const height = (s, d) => val(y, s) - d * val(tilt, s) * (Math.abs(d) > 12 ? 0 : 1);
  const point = (s, d = 0) => { const t = dir(s); return [val(x, s) + t[1] * d, height(s, d), val(z, s) - t[0] * d]; };
  // Where am I? Looks only near the last place: the next leg of a hairpin is just 21 m away
  function find(px, pz, near) {
    let best = Infinity, s = 0, d = 0; const c = Math.round(near / step), a = Math.max(0, c - 12), b = Math.min(last - 1, c + 12);
    for (let i = a; i <= b; i++) { const ux = x[i + 1] - x[i], uz = z[i + 1] - z[i], l2 = ux * ux + uz * uz, t = clamp(((px - x[i]) * ux + (pz - z[i]) * uz) / l2, 0, 1), ex = px - x[i] - ux * t, ez = pz - z[i] - uz * t, q = ex * ex + ez * ez; if (q < best) { best = q; s = (i + t) * step; d = Math.sqrt(q) * Math.sign(ex * uz - ez * ux); } }
    return { s, d };
  }
  // The nearest allowed place for something that needs m metres to each side, or null when it is already inside
  function hold(s, d, m) {
    const h = val(half, s) - m, lo = m + 1, hi = length - m - 1; if (s >= lo && s <= hi && Math.abs(d) <= h) return null;
    const P = PARK, inside = d > 0 && s >= P.s0 + m && s <= P.s1 - m && d <= P.d - m; if (inside) return null;
    const a = { s: clamp(s, lo, hi), d: clamp(d, -h, h) }, b = { s: clamp(s, P.s0 + m, P.s1 - m), d: clamp(d, 0, P.d - m) }, far = q => (q.s - s) ** 2 + (q.d - d) ** 2;
    return d > 0 && far(b) < far(a) ? b : a;
  }
  const slope = s => (val(y, s + 4) - val(y, s - 4)) / 8;
  return { N, step, length, start: line.start, finish: line.finish, x, y, z, half, tilt, bend, left, right, tan, val, dir, height, point, find, hold, slope, bendAt: s => val(bend, s), halfAt: s => val(half, s) };
}
