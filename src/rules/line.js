// The racing line: the smoothest way through the road, and how fast each place can be taken. No graphics in here.
const EVERY = 2, ROOM = 1.75, HOLD = 11.5, BRAKE = 9.5; // points per step of the road; metres kept from the edge; cornering and braking in m/s2, a little less than the cars can do
export function racingLine(road) {
  const n = Math.floor((road.N - 1) / EVERY) + 1, L = road.step * EVERY, C = [], M = [], W = [], d = new Float64Array(n), { hypot, max, min, abs, sqrt } = Math;
  for (let i = 0; i < n; i++) { const s = Math.min(i * L, road.length - 0.01), p = road.point(s), t = road.dir(s); C.push([p[0], p[2]]); M.push([t[1], -t[0]]); W.push(road.halfAt(s) - ROOM); }
  const at = (i, k) => C[i][k] + M[i][k] * d[i];
  for (const gap of [8, 4, 2, 1]) for (let q = 0; q < 160; q++) for (let i = gap; i < n - gap; i++) { // pull it straight like a rubber band, first long pieces, then short ones
    const ex = (at(i - gap, 0) + at(i + gap, 0)) / 2 - at(i, 0), ez = (at(i - gap, 1) + at(i + gap, 1)) / 2 - at(i, 1), g = (gap > 1 ? 0.5 : 0.25); d[i] = max(-W[i], min(W[i], d[i] + (ex * M[i][0] + ez * M[i][1]) * g)); }
  const v = new Float64Array(n).fill(99), R = i => { const a = max(0, i - 2), b = min(n - 1, i + 2), ux = at(i, 0) - at(a, 0), uz = at(i, 1) - at(a, 1), wx = at(b, 0) - at(i, 0), wz = at(b, 1) - at(i, 1), x = abs(ux * wz - uz * wx); return x < 1e-6 ? 1e6 : hypot(ux, uz) * hypot(wx, wz) * hypot(ux + wx, uz + wz) / (2 * x); };
  for (let i = 2; i < n - 2; i++) v[i] = min(80, sqrt(HOLD * R(i))); const corner = Float64Array.from(v);
  for (let i = n - 2; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] ** 2 + 2 * BRAKE * L)); // going backwards: where braking must begin
  return { n, step: L, d, v, corner, limit: s => { const f = max(0, min(n - 1.001, s / L)), i = f | 0; return v[i] + (v[i + 1] - v[i]) * (f - i); }, side: s => { const f = max(0, min(n - 1.001, s / L)), i = f | 0; return d[i] + (d[i + 1] - d[i]) * (f - i); } };
}
