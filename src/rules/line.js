// The racing line: the way with the softest bends (outside, inside, outside), and how fast each place can be taken. No graphics in here.
const EVERY = 2, ROOM = 1.9, HOLD = 12.5, BRAKE = 9, SHORT = 2e-3; // points per step of the road; metres kept from the edge; cornering and braking in m/s2, a little less than the cars can do SHORT: how much a short way counts against a soft one (0.002 gives the best time on this road)
export function racingLine(road) {
  const n = Math.floor((road.N - 1) / EVERY) + 1, L = road.step * EVERY, C = [], M = [], W = [], d = new Float64Array(n), { hypot, max, min, abs, sqrt } = Math;
  for (let i = 0; i < n; i++) { const s = min(i * L, road.length - 0.01), p = road.point(s), t = road.dir(s); C.push([p[0], p[2]]); M.push([t[1], -t[0]]); W.push(road.halfAt(s) - ROOM); }
  const at = (i, k) => C[i][k] + M[i][k] * d[i];
  const cost = (i, g) => { if (i < g || i + g >= n) return 0; const ax = at(i, 0) - at(i - g, 0), az = at(i, 1) - at(i - g, 1), bx = at(i + g, 0) - at(i, 0), bz = at(i + g, 1) - at(i, 1), a = hypot(ax, az), b = hypot(bx, bz), k = 2 * (ax * bz - az * bx) / (a * b * hypot(ax + bx, az + bz)); return (k * k + SHORT) * (a + b); }; // how much the way bends here, and a little for its length
  for (const g of [8, 4, 2, 1]) { // move every point a little to the side where the way bends less. First in long pieces, then finer
    for (let q = 0, move = 0.6; q < 90; q++, move *= 0.96) for (let i = q % 2 ? g : n - 1 - (n - 1) % g; i >= 0 && i < n; i += q % 2 ? g : -g) { const was = d[i], here = () => cost(i - g, g) + cost(i, g) + cost(i + g, g); let best = here(), to = was; for (const t of [was + move, was - move]) { d[i] = max(-W[i], min(W[i], t)); const c = here(); if (c < best) { best = c; to = d[i]; } } d[i] = to; }
    if (g > 1) for (let i = 0; i + g < n; i += g) for (let j = 1; j < g; j++) d[i + j] = max(-W[i + j], min(W[i + j], d[i] + (d[i + g] - d[i]) * j / g));
  }
  for (let q = 0; q < 6; q++) for (let i = 1; i < n - 1; i++) d[i] = (d[i - 1] + 2 * d[i] + d[i + 1]) / 4;
  const v = new Float64Array(n).fill(99), R = i => { const a = max(0, i - 2), b = min(n - 1, i + 2), ux = at(i, 0) - at(a, 0), uz = at(i, 1) - at(a, 1), wx = at(b, 0) - at(i, 0), wz = at(b, 1) - at(i, 1), x = abs(ux * wz - uz * wx); return x < 1e-6 ? 1e6 : hypot(ux, uz) * hypot(wx, wz) * hypot(ux + wx, uz + wz) / (2 * x); };
  for (let i = 2; i < n - 2; i++) v[i] = min(80, sqrt(HOLD * R(i))); const corner = Float64Array.from(v);
  for (let i = n - 2; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] ** 2 + 2 * BRAKE * L)); // going backwards: where braking must begin
  return { n, step: L, d, v, corner, limit: s => { const f = max(0, min(n - 1.001, s / L)), i = f | 0; return v[i] + (v[i + 1] - v[i]) * (f - i); }, side: s => { const f = max(0, min(n - 1.001, s / L)), i = f | 0; return d[i] + (d[i + 1] - d[i]) * (f - i); } };
}
