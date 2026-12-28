// The race loop of the test world (tools/drift.html), for the grip tune: a long straight, two hard braking corners, a fast bend and an S. Corners: x, z, radius in m
const CORNERS = [[-80, -240, 45], [-80, 640, 28], [-330, 700, 90], [-470, 420, 130], [-300, 230, 32], [-500, 40, 55], [-420, -240, 60]], { tan, atan2, hypot, abs, sin, cos, PI } = Math;
export const HALF = 7, START = { x: -80, z: 0 }; // half its width, and the line
// Every 4 m a point: x, z and the direction. The first one is the start line
export function makeLoop() {
  const n = CORNERS.length, wrap = a => atan2(sin(a), cos(a)), way = i => { const [a, b] = [CORNERS[i % n], CORNERS[(i + 1) % n]]; return [atan2(b[0] - a[0], b[1] - a[1]), hypot(b[0] - a[0], b[1] - a[1])]; }, cut = i => abs(CORNERS[i % n][2] * tan(wrap(way(i)[0] - way(i + n - 1)[0]) / 2)), out = [];
  for (let i = 0; i < n; i++) { const [a, long] = way(i), from = cut(i), left = long - from - cut(i + 1), [x, z] = CORNERS[i]; if (left < 0) throw Error(`corners ${i} and ${i + 1} do not fit`);
    for (let k = 0, m = Math.ceil(left / 4); k < m; k++) { const s = from + left * k / m; out.push([x + sin(a) * s, z + cos(a) * s, a]); }
    const r = CORNERS[(i + 1) % n][2], turn = wrap(way(i + 1)[0] - a), side = Math.sign(turn), px = x + sin(a) * (from + left), pz = z + cos(a) * (from + left), mx = px + cos(a) * r * side, mz = pz - sin(a) * r * side; for (let k = 0, m = Math.ceil(abs(turn) * r / 4); k < m; k++) { const b = a + turn * k / m; out.push([mx - cos(b) * r * side, mz + sin(b) * r * side, b]); } }
  const first = out.findIndex(([x, z]) => abs(x - START.x) < 1 && z >= START.z); return [...out.slice(first), ...out.slice(0, first)];
}
