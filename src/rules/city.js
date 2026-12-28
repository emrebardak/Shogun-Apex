// The city as numbers: its streets, where a car may drive, and where buildings stand. No graphics in here. x: metres east, z: metres south.
// The streets are drawn after the owner's sketch, in its pixels. K alone makes the whole city bigger or smaller, the streets keep their width.
export const K = 1.3, MIDDLE = [960, 900], at = ([a, b]) => [(a - MIDDLE[0]) * K, (b - MIDDLE[1]) * K];
const { hypot, max, min, abs, sin, cos, atan2, ceil, floor, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));

// half: half the width of the asphalt, side: the pavement, on which a car can drive too. Behind it is the wall
export const KIND = { ring: { half: 5.8, side: 0.8 }, link: { half: 4.8, side: 0.7 }, ramp: { half: 3.6, side: 0.6 }, loop: { half: 4.6, side: 0.7 }, main: { half: 6.5, side: 3 }, side: { half: 5, side: 2.5 }, old: { half: 4.5, side: 1.5 }, hill: { half: 4.5, side: 1 } };
// The ring is a city expressway on pillars, `UP` metres high, clockwise from the north. In the north-west it goes through the mountain. It is two roads with a gap between them, each for one way: cars drive on the left, so the outer one goes clockwise
export const UP = 8, TOP = 16, APART = 7.5 /* m from the middle of the ring to the middle of each of its two roads */, RING = [[950, 262], [1100, 266], [1240, 276], [1400, 292], [1490, 316], [1570, 358], [1628, 412], [1665, 480], [1697, 570], [1725, 670], [1743, 790], [1750, 900], [1747, 998], [1735, 1085], [1712, 1150], [1676, 1215], [1642, 1280], [1620, 1350], [1606, 1430], [1580, 1505], [1530, 1556], [1450, 1582], [1350, 1590], [1200, 1590], [1050, 1580], [930, 1562], [793, 1543], [700, 1530], [560, 1500], [450, 1468], [370, 1432], [315, 1382], [275, 1315], [235, 1250], [195, 1190], [166, 1120], [158, 1040], [163, 950], [175, 860], [185, 770], [200, 680], [225, 595], [262, 527], [320, 450], [410, 378], [520, 320], [620, 290], [715, 276], [830, 265]];
// Exits to the city, as they are usual in Japan (a diamond): four ramps, two on each side, which leave the ring on its outer edge, come down beside it and end at the big street that crosses below. [metres along from that street, metres beside the middle of the ring, height]
export const EXITS = [[950, 262, 'North'], [1748, 985, 'East'], [793, 1543, 'South'], [178, 795, 'West']], OFF = 20.5; const RAMP = [[290, 9.6, UP], [240, 12.4, UP], [196, OFF, UP], [160, OFF, 6.9], [118, OFF, 4], [76, OFF, 1.1], [42, OFF, 0], [20, OFF, 0], [0, OFF, 0]];
// Where a road leaves the city: a trumpet, the usual junction in Japan for a road that ends at another one. The two roads, one for each way, cross the ring on bridges at height TOP. Two ramps go straight, one is a loop of 270 degrees, the last one goes around the loop. No ramp crosses another
export const TRUMPETS = [[1596, 380, 'North-east'], [305, 1368, 'South-west']]; const LOOP = 36, DIRECT = [[250, 9.4, UP], [200, 12.6, UP], [145, 30, 8.5], [95, 62, 11.2], [50, 108, 14.6], [20, 160, TOP], [9, 205, TOP], [6.5, 240, TOP]], AROUND = [[250, -9.4, UP], [200, -12.2, UP], [160, -27, 8.3], [110, -72, 10.5, 1], [75, -100, 12.9, 1], [40, -112, 14.9, 1], [8, -100, TOP, 1], [-6, -76, TOP, 1], [-6, -54, TOP, 1], [-6, -40, TOP, 1]] /* a 1 at the end: measured from the straight middle line of the junction, not along the bend of the ring */;
const TURN = [[6, -36, TOP, 1], ...Array.from({ length: 13 }, (_, i) => { const a = i * PI / 8, q = clamp((i - 0.7) / 9, 0, 1), k = q * q * (3 - 2 * q); return [6 + LOOP - LOOP * cos(a), -13 - LOOP - LOOP * sin(a), UP + (TOP - UP) * (1 - k), 1]; }), [12, -9.8, UP], [-40, -8.6, UP]], AWAY = [[-6, -46, TOP, 1], [-6, 60, TOP], [-6, 180, TOP], [-6, 300, TOP]];
const BELT = 62; // m inside the ring: here a street joins the ends of all streets that lead there. [from, to], clockwise, beside these places of the ring
const BELTS = [[[1690, 565], [1748, 985]], [[1650, 1255], [185, 1183]], [[160, 1012], [205, 655]]];
// [kind, points, name]. An end near another street is joined to it; the names are for tests and for the page
export const STREETS = [
  // the three avenues from north to south, and the streets across
  ['main', [[950, 262], [956, 330], [956, 445], [961, 572], [928, 738], [875, 850], [810, 970]]], ['main', [[1115, 594], [1085, 793], [1035, 905], [985, 1045], [924, 1187], [850, 1325], [816, 1420], [793, 1543]]], ['main', [[1375, 520], [1330, 650], [1262, 850], [1215, 965], [1195, 1088], [1192, 1272], [1205, 1440], [1200, 1590]]],
  ['main', [[480, 545], [670, 640], [928, 738], [1085, 793], [1262, 850], [1485, 915], [1748, 985]]], ['main', [[205, 655], [330, 668], [605, 755], [740, 805], [875, 850], [1035, 905], [1215, 965], [1455, 1030]]], ['main', [[1455, 1030], [1520, 1110], [1650, 1255]]],
  ['side', [[703, 455], [785, 455], [956, 445], [1090, 460], [1300, 495], [1375, 520], [1595, 553], [1690, 565]]], ['side', [[785, 455], [715, 570], [670, 640], [605, 755], [620, 862]]], ['side', [[1595, 553], [1552, 706], [1485, 915], [1455, 1030]]],
  ['side', [[703, 335], [703, 455], [715, 570]]], ['side', [[703, 335], [830, 330], [956, 330], [1100, 328], [1300, 332], [1435, 335], [1437, 527]]], ['side', [[1300, 332], [1300, 495]]], ['side', [[961, 572], [1115, 594], [1330, 650], [1552, 706], [1732, 765]]],
  ['side', [[178, 795], [330, 812], [430, 830], [550, 858], [620, 862], [735, 870]]], ['side', [[500, 556], [455, 700], [430, 830]]], ['side', [[985, 1045], [1195, 1088], [1350, 1100], [1455, 1030]]], ['side', [[985, 1045], [900, 1003], [810, 970]]],
  // the old town: a half circle of lanes above the river
  ['old', [[165, 920], [320, 915], [420, 940], [520, 958], [620, 968], [710, 978], [810, 970]]], ['old', [[430, 830], [420, 940], [395, 1030]]], ['old', [[550, 858], [520, 958], [500, 1088]]], ['old', [[620, 862], [620, 968], [625, 1138]]], ['old', [[735, 870], [710, 978], [625, 1138]]], ['old', [[810, 970], [835, 1060], [870, 1155]]],
  ['side', [[160, 1012], [280, 1003], [395, 1030], [500, 1088], [625, 1138], [760, 1162], [870, 1155], [924, 1187], [1010, 1240], [1100, 1272], [1192, 1272]]], // along the river
  // south of the river
  ['old', [[395, 1030], [355, 1125], [345, 1168]]], ['side', [[625, 1138], [597, 1245], [566, 1370], [545, 1495]]], ['side', [[185, 1183], [345, 1168], [450, 1188], [597, 1245], [720, 1282], [850, 1325], [960, 1350], [1060, 1395], [1205, 1440], [1310, 1500], [1390, 1588]]],
  ['side', [[282, 1335], [420, 1345], [566, 1370], [816, 1420], [1010, 1470], [1203, 1500]]], ['side', [[720, 1282], [690, 1395]]], ['side', [[1060, 1395], [1010, 1470], [1000, 1575]]], ['side', [[1198, 1345], [1330, 1335], [1475, 1330], [1620, 1335]]], ['side', [[1475, 1330], [1475, 1450], [1480, 1580]]], ['side', [[1205, 1440], [1475, 1450], [1604, 1440]]],
  // up the mountain, to a view point
  ['side', [[500, 555], [520, 508], [605, 497], [703, 497]]], ['hill', [[605, 497], [613, 445], [590, 428], [548, 428], [538, 405], [560, 375], [592, 352], [582, 332], [545, 343], [480, 370], [430, 392], [404, 380], [412, 355], [460, 328], [492, 270], [530, 215], [522, 190], [490, 195], [430, 235], [372, 270], [337, 275], [330, 250], [352, 228], [400, 195], [437, 160], [430, 137], [400, 137], [350, 165], [300, 190], [265, 187], [235, 160], [150, 130], [70, 138]], 'hill'],
  ...[[[1404, 583], [1352, 574]], [[1440, 590], [1448, 531]], [[1008, 818], [1066, 838]]].map(p => ['side', p, 'gate']), // the ways into the gas station and its parking area, and to the plaza
];
// Open places: [middle, half its length, half its width in metres, turned by, name]
export const PLACES = [[[1440, 590], 32, 20, 0.182, 'parking'], [[1401, 582.8], 20, 16, 0.182, 'station'], [[1008, 818], 34, 24, 0.33, 'plaza'], [[60, 138], 22, 30, 0, 'view']];
export const STATION = { shop: [0, -11, 9, 3.6], pumps: [[-7, 4, 0.7, 3], [7, 4, 0.7, 3]], roof: [0, 4, 13, 6.5] }; // [along, across, half its length, half its width] from the middle of the gas station
export const RIVER = { half: 22, line: [[-40, 1165], [90, 1135], [160, 1085], [260, 1052], [390, 1078], [500, 1142], [600, 1188], [750, 1218], [900, 1240], [1000, 1290], [1120, 1328], [1210, 1320], [1320, 1268], [1420, 1180], [1520, 1105], [1620, 1058], [1740, 1068], [1850, 1085], [1980, 1070]] };

// A smooth line through points, a point about every `every` metres. Sharp bends stay round, so it never loops. A third number of a point, its height, comes along. closed: the end leads into the beginning
function smooth(P, every = 4, closed = false) {
  const out = [], n = P.length, get = i => closed ? P[(i + n) % n] : P[i]; for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = get(i), c = get(i + 1), a = get(i - 1) || b.map((v, k) => 2 * v - c[k]), d = get(i + 2) || c.map((v, k) => 2 * v - b[k]), T = [0]; for (const [p, q] of [[a, b], [b, c], [c, d]]) T.push(T.at(-1) + Math.sqrt(hypot(p[0] - q[0], p[1] - q[1])));
    const m = max(1, ceil(hypot(c[0] - b[0], c[1] - b[1]) / every)), mix = (p, q, u, v, t) => p.map((w, k) => (w * (v - t) + q[k] * (t - u)) / (v - u));
    for (let j = 0; j < m; j++) { const t = T[1] + (T[2] - T[1]) * j / m, A1 = mix(a, b, T[0], T[1], t), A2 = mix(b, c, T[1], T[2], t), A3 = mix(c, d, T[2], T[3], t); out.push(mix(mix(A1, A2, T[0], T[2], t), mix(A2, A3, T[1], T[3], t), T[1], T[2], t)); }
  } out.push(closed ? [...out[0]] : P.at(-1)); return out;
}
const foot = (x, z, a, b) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); return [a[0] + ux * t, a[1] + uz * t, a[2] + (b[2] - a[2]) * t]; };
const nearest = (x, z, line) => { let best = [Infinity]; for (let i = 1; i < line.length; i++) { const f = foot(x, z, line[i - 1], line[i]), d = hypot(x - f[0], z - f[1]); if (d < best[0]) best = [d, ...f]; } return best; };
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);

export function makeCity() {
  const flat = P => smooth(P.map(at)).map(([x, z]) => [x, z, 0]), ring = smooth(RING.map(at), 4, true).map(([x, z]) => [x, z, UP]), upTo = [0]; for (let i = 1; i < ring.length; i++) upTo.push(upTo[i - 1] + hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1])); const around = upTo.at(-1);
  // Places seen from the ring: s metres along it (clockwise), o metres out of the city from its middle
  const beside = (s, o, y) => { s = (s % around + around) % around; let i = upTo.findIndex(u => u > s); if (i < 1) i = 1; const a = ring[i - 1], b = ring[i], l = upTo[i] - upTo[i - 1], t = (s - upTo[i - 1]) / l, dir = k => { const p = ring[(k - 1 + ring.length - 1) % (ring.length - 1)], q = ring[k % (ring.length - 1) + 1], m = hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / m, (q[1] - p[1]) / m]; }, d0 = dir(i - 1), d1 = dir(i), tx = d0[0] + (d1[0] - d0[0]) * t, tz = d0[1] + (d1[1] - d0[1]) * t; return [a[0] + (b[0] - a[0]) * t + tz * o, a[1] + (b[1] - a[1]) * t - tx * o, y]; };
  const along = p => { const [x, z] = at(p); let best = [Infinity, 0]; for (let i = 1; i < ring.length; i++) { const f = foot(x, z, ring[i - 1], ring[i]), d = hypot(x - f[0], z - f[1]); if (d < best[0]) best = [d, upTo[i - 1] + hypot(f[0] - ring[i - 1][0], f[1] - ring[i - 1][1])]; } return best[1]; };
  const lead = (kind, name, s, P, a = 1, b = 1, back = false) => { const Q = P.map(([t, o, y, own]) => [t * a, o * b, y, own]), put = ([t, o, y, own]) => { const p = beside(s + t, o, clamp(y, 0, TOP)); if (kind === 'ramp') return p; const [a, b] = beside(s, 0, 0), [c, d] = beside(s, 1, 0), nx = c - a, nz = d - b, ease = k => k * k * (3 - 2 * k), e = own ? 1 : o < 0 ? 0 : ease(clamp((o - 15) / 45, 0, 1)) * ease(clamp((85 - abs(t)) / 70, 0, 1)); return [p[0] + (a + nx * o - nz * t - p[0]) * e, p[1] + (b + nz * o + nx * t - p[1]) * e, p[2]]; }, line = (kind === 'ramp' ? smooth(Q).map(put) : smooth(Q.map(put))).map(([x, z, y]) => [x, z, clamp(y, 0, TOP)]); /* a junction follows the bend of the ring close to it, further away it is straight */ return { kind, name, ...KIND[kind], line: back ? line.reverse() : line }; }; // back: cars drive it from the last point to the first
  const way = (o, n = ceil(around / 4)) => Array.from({ length: n + 1 }, (_, i) => beside((o > 0 ? i % n : (n - i) % n) * around / n, o, UP));
  const streets = [1, -1].map(e => ({ kind: 'ring', name: 'ring', ...KIND.ring, line: way(e * APART) })); for (const p of EXITS) for (const a of [1, -1]) for (const b of [1, -1]) streets.push(lead('ramp', 'ramp', along(p), RAMP, a, b, a === b));
  for (const p of TRUMPETS) { const s = along(p); streets.push(lead('link', 'exit', s, AWAY), lead('link', 'exit', s, AWAY, -1, 1, true), lead('loop', 'direct', s, DIRECT, 1, 1, true), lead('loop', 'direct', s, DIRECT, -1), lead('loop', 'loop', s, TURN), lead('loop', 'around', s, AROUND)); }
  const first = streets.length; for (const [a, b] of BELTS) { const from = along(a), long = (along(b) - from + around) % around, n = ceil(long / 4); streets.push({ kind: 'side', name: 'belt', ...KIND.side, line: Array.from({ length: n + 1 }, (_, i) => beside(from + long * i / n, -BELT, 0)) }); }
  // The big street of an exit goes on below the ring, to the ramps on its other side. All others that lead to the ring stop at the belt
  for (const [kind, P, name = ''] of STREETS) { let line = P.map(at); const out = [0, 1].map(e => EXITS.find(q => q[0] === P.at(-e)[0] && q[1] === P.at(-e)[1])); if (out[1]) line = [...line.slice(0, -1), ...[-BELT, -OFF, OFF].map(o => beside(along(out[1]), o, 0).slice(0, 2))]; if (out[0]) line = [...[OFF, -OFF, -BELT].map(o => beside(along(out[0]), o, 0).slice(0, 2)), ...line.slice(1)];
    line = smooth(line).map(([x, z]) => [x, z, 0]); for (const e of [0, 1]) { if (e) line.reverse(); if (!out[e] && kind !== 'hill') while (nearest(line[0][0], line[0][1], ring)[0] < BELT) line.shift(); if (e) line.reverse(); } streets.push({ kind, name, ...KIND[kind], line, marks: P.map(at) }); }
  const ground = streets.slice(first);
  // Ends that stop just before another street are led on to it
  const JOIN = 45; for (const s of ground) if (s.name !== 'gate' && s.name !== 'belt') for (const back of [false, true]) { if (back) s.line.reverse(); const [x, z] = s.line[0]; let best = [JOIN]; for (const o of ground) if (o !== s) { const f = nearest(x, z, o.line); if (f[0] < best[0]) best = f; } if (best[0] < JOIN && best[0] > 0.5) s.line.unshift([best[1], best[2], 0]); if (back) s.line.reverse(); }
  // Where streets meet there is more room, to drift from one into the next
  const joints = []; for (const s of ground) if (s.name !== 'gate') for (const o of ground) if (o !== s && o.name !== 'gate') for (const [x, z] of [s.line[0], s.line.at(-1), ...(s.marks || [])]) { const f = nearest(x, z, o.line); if (f[0] < 2 && !joints.some(j => hypot(j.x - x, j.z - z) < 12)) joints.push({ x, z, y: 0, half: max(s.half, o.half) * (s.kind === 'old' && o.kind === 'old' ? 1.45 : 1.6), side: max(s.side, o.side) }); }
  for (const p of EXITS) for (const e of [1, -1]) { const [x, z] = beside(along(p), e * OFF, 0); joints.push({ x, z, y: 0, half: 9.6, side: 0.8 }); }
  for (const p of TRUMPETS) { const [x, z] = beside(along(p), 300, 0); joints.push({ x, z, y: TOP, half: 15, side: 0.8, end: true }); } // road works, with room to turn around
  const places = PLACES.map(([p, l, w, turn, name]) => { const [x, z] = at(p); return { x, z, l, w, turn, name, cos: cos(turn), sin: sin(turn) }; });

  // Where a car may be: near a piece of a street (r: how near), or in an open place, and only at its own height: another street may run above it. Sorted into squares of 40 m
  const CELL = 40, MORE = 8, LEVEL = 2, cells = new Map(), put = (s, x0, z0, x1, z1) => { for (let i = floor((x0 - MORE) / CELL); i <= floor((x1 + MORE) / CELL); i++) for (let j = floor((z0 - MORE) / CELL); j <= floor((z1 + MORE) / CELL); j++) { const k = i * 10000 + j; cells.has(k) ? cells.get(k).push(s) : cells.set(k, [s]); } };
  const piece = (a, b, half, r, of, A, B) => put({ a, b, half, r, of, A, B }, min(a[0], b[0]) - r, min(a[1], b[1]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r);
  for (const s of streets) { const L = s.line, way = L.map((_, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], p = L[i], u = hypot(p[0] - a[0], p[1] - a[1]) || 1, v = hypot(b[0] - p[0], b[1] - p[1]) || 1; return [(p[0] - a[0]) / u + (b[0] - p[0]) / v, (p[1] - a[1]) / u + (b[1] - p[1]) / v]; }); for (let i = 1; i < L.length; i++) piece(L[i - 1], L[i], s.half, s.half + s.side, s, way[i - 1], way[i]); } /* A B: the direction of the street at both ends of the piece */ for (const j of joints) piece([j.x, j.z, j.y], [j.x, j.z, j.y], j.half, j.half + j.side, j); for (const p of places) { const r = hypot(p.l, p.w); put({ box: p }, p.x - r, p.z - r, p.x + r, p.z + r); }
  const near = (x, z) => cells.get(floor(x / CELL) * 10000 + floor(z / CELL)) || [];
  const local = (p, x, z) => [(x - p.x) * p.cos + (z - p.z) * p.sin, (z - p.z) * p.cos - (x - p.x) * p.sin], world = (p, u, v) => [p.x + u * p.cos - v * p.sin, p.z + u * p.sin + v * p.cos];
  // Every piece here with how far inside it the place is, and the height of the piece there
  function* parts(x, z) { for (const s of near(x, z)) if (!s.solid) { if (s.box) { const [u, v] = local(s.box, x, z); yield [min(s.box.l - abs(u), s.box.w - abs(v)), 0, s]; } else { const f = foot(x, z, s.a, s.b); yield [s.r - hypot(x - f[0], z - f[1]), f[2], s, f]; } } }
  // The height on a piece, between the lines across the street at its two ends. In a bend these lines are not parallel; without that the height would go in small steps beside the middle, and a car would shake.
  // Second number: how far the place is outside these two lines. On the outer side of a bend two pieces are equally near, and this tells which one it belongs to
  const rise = ({ a, b, A, B }, x, z) => { const u = ((x - a[0]) * A[0] + (z - a[1]) * A[1]) / hypot(...A), w = ((b[0] - x) * B[0] + (b[1] - z) * B[1]) / hypot(...B); return [a[2] + (b[2] - a[2]) * (u + w > 1e-6 ? clamp(u / (u + w), 0, 1) : 0.5), max(0, -u, -w)]; };
  // How far it is to the wall: above zero inside. Below -8 it only says "far outside"
  function room(x, z, y = 0) { let r = -MORE; for (const [q, h] of parts(x, z)) if (abs(h - y) < LEVEL) r = max(r, q); for (const s of near(x, z)) if (s.solid && y < LEVEL) { const [u, v] = local(s.solid, x, z); r = min(r, max(abs(u) - s.solid.l, abs(v) - s.solid.w)); } return r; }
  // The height of the street for somebody who is at about height y. Where two roads lie over each other it is a mean of both, so there is no step. Of each road only the nearest piece counts
  function height(x, z, y = 0) { const best = new Map(); let sum = 0, all = 0, r = -MORE, to = y; for (const [q, flat, s] of parts(x, z)) if (abs(flat - y) < LEVEL) { const o = s.of || s.box, b = best.get(o), [h, out] = s.A ? rise(s, x, z) : [flat, 0]; if (!b || q - out > b[2]) best.set(o, [q, h, q - out]); if (q > r) { r = q; to = h; } } for (const [q, h] of best.values()) if (q > 0) { sum += q * q * h; all += q * q; } return all > 1e-9 ? sum / all : to; }
  // Is there a street, at any height below y? more: also this near to it
  const covers = (x, z, more = 0, y = Infinity) => { for (const [q, h] of parts(x, z)) if (q > -more && h < y) return true; return false; };
  function inner(x, z, m, y) {
    let best = null, far = Infinity; for (const [r, h, s, f] of parts(x, z)) { if (abs(h - y) >= LEVEL) continue; if (r >= m) return null; let q; if (s.box) { const [u, v] = local(s.box, x, z); q = world(s.box, clamp(u, m - s.box.l, s.box.l - m), clamp(v, m - s.box.w, s.box.w - m)); } else { const d = s.r - r, k = (s.r - m) / d; q = [f[0] + (x - f[0]) * k, f[1] + (z - f[1]) * k]; } const d = hypot(q[0] - x, q[1] - z); if (d < far) { far = d; best = q; } }
    return best;
  }
  // The nearest wall at this height: [how far, place on it]
  const walls = [], fence = new Map(), fences = (x, z) => fence.get(floor(x / CELL) * 10000 + floor(z / CELL)) || [];
  function wall(x, z, y = 0) { let best = [Infinity]; for (const w of fences(x, z)) { const f = foot(x, z, w.a, w.b); if (abs(f[2] - y) >= LEVEL) continue; const d = hypot(x - f[0], z - f[1]); if (d < best[0]) best = [d, f]; } return best; }
  // The nearest allowed place for something that needs m metres to each side, or null when it is already there. It touches the same walls that you see
  function hold(x, z, m, y = 0) {
    let p = [x, z], moved = false, hit = true; for (let i = 0; i < 6 && hit; i++) { const q = inner(...p, 0.02, y); if (q) { p = q; moved = true; }
      hit = false; const [d, f] = wall(...p, y); if (d < m - 1e-6 && d > 1e-6) { p = [f[0] + (p[0] - f[0]) / d * m, f[1] + (p[1] - f[1]) / d * m]; hit = true; }
      if (y < LEVEL) for (const s of near(...p)) if (s.solid) { const b = s.solid, [u, v] = local(b, ...p), du = b.l + m - abs(u), dv = b.w + m - abs(v); if (du > 1e-6 && dv > 1e-6) { p = du < dv ? world(b, (b.l + m) * (u < 0 ? -1 : 1), v) : world(b, u, (b.w + m) * (v < 0 ? -1 : 1)); hit = true; } }
      if (hit) moved = true; }
    return !moved ? null : hit && inner(x, z, m, y) || p; // in a very narrow corner: the nearest place where it surely fits
  }
  // Things that stand in the way on the ground: the pumps and the shop of the gas station
  const solids = [], solid = (x, z, l, w, turn, what) => { const b = { x, z, l, w, turn, what, cos: cos(turn), sin: sin(turn) }, r = hypot(l, w); solids.push(b); put({ solid: b }, x - r, z - r, x + r, z + r); };
  const gas = places.find(p => p.name === 'station'); for (const [what, list] of [['shop', [STATION.shop]], ['pump', STATION.pumps]]) for (const [u, v, l, w] of list) solid(...world(gas, u, v), l, w, gas.turn, what);
  // Walls: along every edge, but only where no other piece goes on there. tips: where two roads part, for the yellow markers
  const tips = []; function edge(P, what, of) { // P: points of the edge of `of`
    const open = (p, t, q) => { const [x, z, y] = p.map((v, k) => v + (q[k] - v) * t); for (const [r, h, s] of parts(x, z)) if (abs(h - y) < LEVEL && r > ((s.of || s.box) === of ? 0.06 : 0.003)) return true; return false; } /* in a bend the edge of a road lies a little inside its own next piece */, at2 = (p, t, q) => [0, 1, 2].map(k => p[k] + (q[k] - p[k]) * t); let from = open(P[0], 0, P[1]) ? null : at2(P[0], 0, P[1]);
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], n = max(1, ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.5)); for (let j = 1; j <= n; j++) { const now = !open(p, j / n, q); if (now !== !!from) { let a = (j - 1) / n, b = j / n; for (let k = 0; k < 5; k++) { const m = (a + b) / 2; if (!open(p, m, q) === now) b = m; else a = m; } const e = at2(p, b, q); if (now) from = e; else { put2(from, e, what); from = null; } tips.push(e); } } if (from) { const e = at2(q, 0, q); put2(from, e, what); from = e; } }
  }
  function put2(a, b, what) { if (hypot(b[0] - a[0], b[1] - a[1]) < 0.02) return; const w = { a, b, what }; walls.push(w); for (let i = floor((min(a[0], b[0]) - MORE) / CELL); i <= floor((max(a[0], b[0]) + MORE) / CELL); i++) for (let j = floor((min(a[1], b[1]) - MORE) / CELL); j <= floor((max(a[1], b[1]) + MORE) / CELL); j++) { const k = i * 10000 + j; fence.has(k) ? fence.get(k).push(w) : fence.set(k, [w]); } }
  const circle = (x, z, y, r, what, of) => { const n = ceil(2 * PI * Math.sqrt(4 * r)); edge(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI; return [x + cos(a) * r, z + sin(a) * r, y]; }), what, of); };
  for (const s of streets) { const r = s.half + s.side, L = s.line, n = L.length; for (const e of [1, -1]) edge(L.flatMap((p, i) => { const closed = s.name === 'ring', a = L[i ? i - 1 : closed ? n - 2 : 0], b = L[i < n - 1 ? i + 1 : closed ? 1 : n - 1], to = (u, v) => atan2(v[1] - u[1], v[0] - u[0]), out = q => { const nx = -sin(q) * e, nz = cos(q) * e; return [p[0] + nx * r, p[1] + nz * r, p[2]]; }; if (a === p || b === p) return [out(to(a, b))]; const u = to(a, p), turn = atan2(sin(to(p, b) - u), cos(to(p, b) - u)), k = ceil(abs(turn) / 0.1); return k < 2 ? [out(u + turn / 2)] : Array.from({ length: k + 1 }, (_, j) => out(u + turn * j / k)); }), s.name, s); /* round a corner where the line has one */ if (s.name !== 'ring') for (const p of [L[0], L.at(-1)]) circle(...p, r, s.name, s); }
  for (const j of joints) circle(j.x, j.z, j.y, j.half + j.side, j.end ? 'works' : 'joint', j); for (const p of places) { const Q = [[1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]].map(([i, j]) => world(p, i * p.l, j * p.w)); for (let i = 0; i < 4; i++) edge([[...Q[i], 0], [...Q[i + 1], 0]], p.name, p); }
  // Pillars: one with a wide head for both roads of the ring, a thinner one for every ramp and bridge. Never on a road below
  const posts = []; for (let s = 6; s < around; s += 32) { let to = s; while (to < s + 24 && [-11, 0, 11].some(o => covers(...beside(to, o, 0).slice(0, 2), 2, UP - 3))) to += 4; const [x, z] = beside(to, 0, 0), [a, b] = beside(to + 1, 0, 0); if (!covers(x, z, 2, UP - 3)) posts.push({ x, z, y: UP, turn: atan2(b - z, a - x), l: 1.1, head: 12.5 }); }
  for (const s of streets) if (s.name !== 'ring' && s.line.some(p => p[2] > 4)) for (let i = 4, go = 0; i < s.line.length - 2; i++) { go -= 4; const [x, z, y] = s.line[i], [a, b] = s.line[i + 1]; if (go > 0 || y < 3.5 || y < UP + 0.2 && nearest(x, z, ring)[0] < OFF - 1 || covers(x, z, 1.8, y - 3)) continue; posts.push({ x, z, y, turn: atan2(b - z, a - x), l: 0.7 }); go = 28; }
  // Signs above the road, some way before an exit: green, as on the expressways of Japan
  const signs = []; for (const [list, far, big] of [[EXITS, 330, ''], [TRUMPETS, 300, ' junction']]) for (const p of list) for (const e of [1, -1]) { const s = along(p) - e * far, [x, z] = beside(s, e * APART, UP), [a, b] = beside(s + e, e * APART, UP); signs.push({ x, z, y: UP, a: atan2(a - x, b - z), text: p[2] + (big || ' exit') }); }
  const river = smooth(RIVER.line.map(at), 8);
  const inside = (x, z) => { let n = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) n = !n; return n; };
  // The nearest place on a street, and the direction of the street there. y: only at this height
  function spot(x, z, y) { let best = [Infinity]; for (const s of streets) if (s.name !== 'gate') for (let i = 1; i < s.line.length; i++) { const a = s.line[i - 1], b = s.line[i], f = foot(x, z, a, b), d = hypot(x - f[0], z - f[1]); if (d < best[0] && (y === undefined || abs(f[2] - y) < LEVEL)) best = [d, f, atan2(b[0] - a[0], b[1] - a[1]), s]; } return { x: best[1][0], z: best[1][1], y: best[1][2], a: best[2], street: best[3] }; }
  return { spot, streets, joints, places, river, ring, room, height, covers, wall, hold, inside, solids, walls, tips, signs, posts, gas, world, beside, along, start: { x: places[0].x - 12, z: places[0].z, a: PI / 2 - 0.182 } };
}

// Which part of the city a place belongs to
export function zoneAt(x, z) { const a = x / K + MIDDLE[0], b = z / K + MIDDLE[1]; return hypot((a - 1020) / 1.25, b - 740) < 185 ? 'neon' : a < 880 && b > 850 && b < 1180 ? 'old' : a > 1210 && b > 1290 ? 'works' : 'homes'; }
const SIZES = { neon: [[16, 30], [14, 22], [16, 58]], old: [[7, 12], [8, 11], [5, 8]], works: [[24, 44], [18, 30], [8, 14]], homes: [[10, 20], [9, 14], [6, 14]] }; // along the street, away from it, height
export const FIXED = [{ p: [1035, 655], w: 16, d: 16, h: 95, turn: 0.33, zone: 'neon' }, { p: [1420, 765], w: 130, d: 60, h: 12, turn: 0.3, zone: 'homes' }, { p: [1185, 398], w: 90, d: 120, h: 9, turn: 0.05, zone: 'homes' }]; // the tower, the big shop, the stadium

export const CLEAR = 45; // m from the middle of the ring without houses
// Boxes along both sides of the streets inside the ring. They never touch a street, the river or each other
export function buildings(city) {
  const all = [], rand = rng(7), pick = ([a, b]) => a + (b - a) * rand(), cells = new Map(), C = 60, corners = b => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [b.x + i * b.w / 2 * b.cos - j * b.d / 2 * b.sin, b.z + i * b.w / 2 * b.sin + j * b.d / 2 * b.cos]);
  const apart = (a, b) => { for (const q of [a, b]) for (const [x, z] of [[q.cos, q.sin], [-q.sin, q.cos]]) { const A = a.at.map(p => p[0] * x + p[1] * z), B = b.at.map(p => p[0] * x + p[1] * z); if (max(...A) + 0.6 < min(...B) || max(...B) + 0.6 < min(...A)) return true; } return false; };
  function add(b, force) {
    b.cos = cos(b.turn); b.sin = sin(b.turn); b.at = corners(b); if (!city.inside(b.x, b.z)) return false;
    for (let e = 0; e < 4; e++) { const [p, q] = [b.at[e], b.at[(e + 1) % 4]], n = ceil(hypot(p[0] - q[0], p[1] - q[1]) / 3); for (let i = 0; i < n; i++) if (city.covers(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, 0.2)) return false; } if (city.covers(b.x, b.z, 0.2)) return false;
    if (nearest(b.x, b.z, city.river)[0] < RIVER.half + 4 + hypot(b.w, b.d) / 2) return false;
    if (nearest(b.x, b.z, city.ring)[0] < CLEAR + b.w / 2 || city.streets.some(s => (s.kind === 'loop' || s.kind === 'link') && nearest(b.x, b.z, s.line)[0] < 18 + b.w / 2)) return false; // no houses along the ring and its junctions
    const keys = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) keys.push((floor(b.x / C) + i) * 10000 + floor(b.z / C) + j); if (all.some(o => (o.big || force) && !apart(b, o)) || keys.some(k => cells.get(k)?.some(o => !apart(b, o)))) return false;
    const k = floor(b.x / C) * 10000 + floor(b.z / C); cells.has(k) ? cells.get(k).push(b) : cells.set(k, [b]); all.push(b); return true;
  }
  for (const { p, ...f } of FIXED) { const [x, z] = at(p); add({ x, z, ...f, big: true }, true); }
  for (const s of city.streets) if (['main', 'side', 'old'].includes(s.kind) && s.name !== 'gate') for (const side of [1, -1]) {
    let left = 0, gap = 0; for (let i = 1; i < s.line.length; i++) { const [a, b] = [s.line[i - 1], s.line[i]], l = hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l; for (let t = 0; t < l; t += 2, left -= 2) { if (left > 0) continue; const x = a[0] + tx * t, z = a[1] + tz * t, zone = zoneAt(x, z), S = SIZES[zone]; const w = pick(S[0]), d = pick(S[1]), h = pick(S[2]), off = s.half + s.side + d / 2 + 0.5, wide = tx * w / 2, deep = tz * w / 2; if (add({ x: x + wide - tz * side * off, z: z + deep + tx * side * off, w, d, h, turn: atan2(tz, tx), zone })) left = w + (rand() < 0.2 ? pick([4, 10]) : 1); } }
  }
  return all;
}
