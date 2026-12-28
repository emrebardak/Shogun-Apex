// The city as numbers: its streets, where a car may drive, and where buildings stand. No graphics in here. x: metres east, z: metres south.
// The streets are drawn after the owner's sketch, in its pixels. K alone makes the whole city bigger or smaller, the streets keep their width.
export const K = 1.3, MIDDLE = [960, 900], at = ([a, b]) => [(a - MIDDLE[0]) * K, (b - MIDDLE[1]) * K];
const { hypot, max, min, abs, sin, cos, atan2, ceil, floor, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));

// half: half the width of the asphalt, side: the pavement, on which a car can drive too. Behind it is the wall
export const KIND = { ring: { half: 9, side: 1.5 }, round: { half: 9, side: 2 }, main: { half: 6.5, side: 3 }, side: { half: 5, side: 2.5 }, old: { half: 4.5, side: 1.5 }, hill: { half: 4.5, side: 1 } };
export const ROUND = 34; // m, the middle of the lane of a roundabout
export const ROUNDS = [[950, 258], [1747, 998], [1600, 1555], [793, 1543], [303, 1420]]; // clockwise from the north
const [N, E, SE, S, SW] = ROUNDS;
// [kind, points, name]. An end near another street is joined to it; the names are for tests and for the page
export const STREETS = [
  ['ring', [N, [1100, 268], [1240, 283], [1400, 290], [1490, 312], [1570, 355], [1625, 410], [1660, 480], [1695, 570], [1725, 670], [1745, 790], [1752, 900], E], 'ring'], ['ring', [E, [1742, 1070], [1722, 1135], [1680, 1200], [1642, 1270], [1618, 1340], [1606, 1430], SE], 'ring'], ['ring', [SE, [1480, 1580], [1350, 1590], [1200, 1590], [1050, 1580], [930, 1562], S], 'ring'],
  ['ring', [S, [700, 1530], [560, 1500], [450, 1470], [380, 1448], SW], 'ring'], ['ring', [SW, [290, 1350], [265, 1300], [235, 1250], [195, 1190], [166, 1120], [158, 1040], [163, 950], [175, 860], [185, 770], [200, 680], [225, 595], [262, 527], [320, 450], [410, 378], [520, 320], [620, 290], [715, 281], [830, 272], N], 'ring'], // the last piece goes through the mountain
  ['ring', [N, [958, 150]], 'exit'], ['ring', [E, [1860, 1016]], 'exit'], ['ring', [SE, [1720, 1515]], 'exit'], ['ring', [SW, [262, 1530]], 'exit'],
  // the three avenues from north to south, and the streets across
  ['main', [N, [956, 330], [956, 445], [961, 572], [928, 738], [875, 850], [810, 970]]], ['main', [[1115, 594], [1085, 793], [1035, 905], [985, 1045], [924, 1187], [850, 1325], [816, 1420], S]], ['main', [[1375, 520], [1330, 650], [1262, 850], [1215, 965], [1195, 1088], [1192, 1272], [1205, 1440], [1200, 1590]]],
  ['main', [[480, 545], [670, 640], [928, 738], [1085, 793], [1262, 850], [1485, 915], E]], ['main', [[205, 655], [330, 668], [605, 755], [740, 805], [875, 850], [1035, 905], [1215, 965], [1455, 1030]]], ['main', [[1455, 1030], [1520, 1110], [1650, 1255]]],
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
  ...[[[1385, 590], [1345, 590]], [[1555, 640], [1580, 625]], [[1470, 690], [1470, 675]], [[1485, 575], [1490, 540]], [[1008, 818], [1066, 838]]].map(p => ['side', p, 'gate']), // the four ways into the parking area, and the one to the plaza
];
// Open places: [middle, half its length, half its width in metres, turned by, name]
export const PLACES = [[[1476, 623], 118, 74, 0.182, 'parking'], [[1008, 818], 34, 24, 0.33, 'plaza'], [[60, 138], 22, 30, 0, 'view']];
export const RIVER = { half: 22, line: [[-40, 1165], [90, 1135], [160, 1085], [260, 1052], [390, 1078], [500, 1142], [600, 1188], [750, 1218], [900, 1240], [1000, 1290], [1120, 1328], [1210, 1320], [1320, 1268], [1420, 1180], [1520, 1105], [1620, 1058], [1740, 1068], [1850, 1085], [1980, 1070]] };

// A smooth line through points, a point about every `every` metres. Sharp bends stay round, so it never loops
function smooth(P, every = 4) {
  const out = [], n = P.length; for (let i = 0; i < n - 1; i++) {
    const b = P[i], c = P[i + 1], a = P[i - 1] || [2 * b[0] - c[0], 2 * b[1] - c[1]], d = P[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]], T = [0]; for (const [p, q] of [[a, b], [b, c], [c, d]]) T.push(T.at(-1) + Math.sqrt(hypot(p[0] - q[0], p[1] - q[1])));
    const m = max(1, ceil(hypot(c[0] - b[0], c[1] - b[1]) / every)), mix = (p, q, u, v, t) => [0, 1].map(k => (p[k] * (v - t) + q[k] * (t - u)) / (v - u));
    for (let j = 0; j < m; j++) { const t = T[1] + (T[2] - T[1]) * j / m, A1 = mix(a, b, T[0], T[1], t), A2 = mix(b, c, T[1], T[2], t), A3 = mix(c, d, T[2], T[3], t); out.push(mix(mix(A1, A2, T[0], T[2], t), mix(A2, A3, T[1], T[3], t), T[1], T[2], t)); }
  } out.push(P.at(-1)); return out;
}
const foot = (x, z, a, b) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); return [a[0] + ux * t, a[1] + uz * t]; };
const nearest = (x, z, line) => { let best = [Infinity]; for (let i = 1; i < line.length; i++) { const f = foot(x, z, line[i - 1], line[i]), d = hypot(x - f[0], z - f[1]); if (d < best[0]) best = [d, ...f]; } return best; };
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);

export function makeCity() {
  const mids = ROUNDS.map(at), streets = STREETS.map(([kind, P, name = '']) => ({ kind, name, ...KIND[kind], line: smooth(P.map(at)) }));
  // Streets that meet a roundabout end on its lane. Without this they would cross the island
  for (const s of streets) for (const m of mids) for (const back of [false, true]) { if (back) s.line.reverse(); if (hypot(s.line[0][0] - m[0], s.line[0][1] - m[1]) < 1) { while (hypot(s.line[1][0] - m[0], s.line[1][1] - m[1]) < ROUND + 1) s.line.shift(); const [x, z] = s.line[1], l = hypot(x - m[0], z - m[1]); s.line[0] = [m[0] + (x - m[0]) / l * ROUND, m[1] + (z - m[1]) / l * ROUND]; } if (back) s.line.reverse(); }
  for (const m of mids) streets.push({ kind: 'round', name: 'round', ...KIND.round, mid: m, line: Array.from({ length: 57 }, (_, i) => [m[0] + ROUND * cos(i / 28 * PI), m[1] + ROUND * sin(i / 28 * PI)]) });
  // Ends that stop just before another street are led on to it
  const JOIN = 45; for (const s of streets) if (!['round', 'gate', 'exit'].includes(s.name)) for (const back of [false, true]) { if (back) s.line.reverse(); const [x, z] = s.line[0]; let best = [JOIN]; for (const o of streets) if (o !== s) { const f = nearest(x, z, o.line); if (f[0] < best[0]) best = f; } if (best[0] < JOIN && best[0] > 0.5) s.line.unshift([best[1], best[2]]); if (back) s.line.reverse(); }
  // Where streets meet there is more room, to drift from one into the next
  const joints = []; for (const s of streets) if (s.name !== 'gate' && s.name !== 'round') for (const o of streets) if (o !== s && o.name !== 'round' && o.name !== 'gate') { for (const [x, z] of [s.line[0], s.line.at(-1), ...(STREETS[streets.indexOf(s)]?.[1] || []).map(at)]) { const f = nearest(x, z, o.line); if (f[0] < 2 && !joints.some(j => hypot(j.x - x, j.z - z) < 12) && !mids.some(m => hypot(x - m[0], z - m[1]) < ROUND + 5)) joints.push({ x, z, half: max(s.half, o.half) * (s.kind === 'old' && o.kind === 'old' ? 1.45 : 1.6), side: max(s.side, o.side) }); } }
  for (const s of streets) if (s.kind !== 'round') for (const [x, z] of [s.line[0], s.line.at(-1)]) for (const [a, b] of mids) if (abs(hypot(x - a, z - b) - ROUND) < 1) joints.push({ x: a + (x - a) * 1.3, z: b + (z - b) * 1.3, half: s.half * 1.9, side: s.side, mouth: true }); // a roundabout opens towards its streets
  const places = PLACES.map(([p, l, w, turn, name]) => { const [x, z] = at(p); return { x, z, l, w, turn, name, cos: cos(turn), sin: sin(turn) }; });

  // Where a car may be: near a piece of a street (r: how near), or in an open place. Sorted into squares of 40 m
  const CELL = 40, MORE = 8, cells = new Map(), put = (s, x0, z0, x1, z1) => { for (let i = floor((x0 - MORE) / CELL); i <= floor((x1 + MORE) / CELL); i++) for (let j = floor((z0 - MORE) / CELL); j <= floor((z1 + MORE) / CELL); j++) { const k = i * 10000 + j; cells.has(k) ? cells.get(k).push(s) : cells.set(k, [s]); } };
  const piece = (a, b, half, r) => put({ a, b, half, r }, min(a[0], b[0]) - r, min(a[1], b[1]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r);
  for (const s of streets) for (let i = 1; i < s.line.length; i++) piece(s.line[i - 1], s.line[i], s.half, s.half + s.side); for (const j of joints) piece([j.x, j.z], [j.x, j.z], j.half, j.half + j.side); for (const p of places) { const r = hypot(p.l, p.w); put({ box: p }, p.x - r, p.z - r, p.x + r, p.z + r); }
  const near = (x, z) => cells.get(floor(x / CELL) * 10000 + floor(z / CELL)) || [];
  const local = (p, x, z) => [(x - p.x) * p.cos + (z - p.z) * p.sin, (z - p.z) * p.cos - (x - p.x) * p.sin], world = (p, u, v) => [p.x + u * p.cos - v * p.sin, p.z + u * p.sin + v * p.cos];
  // How far it is to the wall: above zero inside. Below -8 it only says "far outside"
  function room(x, z) { let r = -MORE; for (const s of near(x, z)) { if (s.box) { const [u, v] = local(s.box, x, z); r = max(r, min(s.box.l - abs(u), s.box.w - abs(v))); } else { const f = foot(x, z, s.a, s.b); r = max(r, s.r - hypot(x - f[0], z - f[1])); } } return r; }
  const paved = (x, z) => near(x, z).some(s => { if (s.box) return room(x, z) > 0; const f = foot(x, z, s.a, s.b); return hypot(x - f[0], z - f[1]) <= s.half; });
  // The nearest allowed place for something that needs m metres to each side, or null when it is already inside
  function hold(x, z, m) {
    let best = null, far = Infinity; for (const s of near(x, z)) { let q; if (s.box) { const [u, v] = local(s.box, x, z), a = clamp(u, m - s.box.l, s.box.l - m), b = clamp(v, m - s.box.w, s.box.w - m); if (a === u && b === v) return null; q = world(s.box, a, b); } else { const f = foot(x, z, s.a, s.b), d = hypot(x - f[0], z - f[1]), r = s.r - m; if (d <= r) return null; q = [f[0] + (x - f[0]) / d * r, f[1] + (z - f[1]) / d * r]; } const d = hypot(q[0] - x, q[1] - z); if (d < far) { far = d; best = q; } }
    return best;
  }
  const river = smooth(RIVER.line.map(at), 8), ring = streets.filter(s => s.name === 'ring').flatMap(s => s.line); // the ring, piece after piece, all the way around
  const inside = (x, z) => { let n = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) n = !n; return n; };
  // The nearest place on a street, and the direction of the street there
  function spot(x, z) { let best = [Infinity]; for (const s of streets) if (s.name !== 'gate') for (let i = 1; i < s.line.length; i++) { const a = s.line[i - 1], b = s.line[i], f = foot(x, z, a, b), d = hypot(x - f[0], z - f[1]); if (d < best[0]) best = [d, f, atan2(b[0] - a[0], b[1] - a[1])]; } return { x: best[1][0], z: best[1][1], a: best[2] }; }
  return { spot, streets, mids, joints, places, river, ring, room, paved, hold, inside, start: { x: places[0].x - 60, z: places[0].z, a: PI / 2 - 0.182 } };
}

// Which part of the city a place belongs to
export function zoneAt(x, z) { const a = x / K + MIDDLE[0], b = z / K + MIDDLE[1]; return hypot((a - 1020) / 1.25, b - 740) < 185 ? 'neon' : a < 880 && b > 850 && b < 1180 ? 'old' : a > 1210 && b > 1290 ? 'works' : 'homes'; }
const SIZES = { neon: [[16, 30], [14, 22], [16, 58]], old: [[7, 12], [8, 11], [5, 8]], works: [[24, 44], [18, 30], [8, 14]], homes: [[10, 20], [9, 14], [6, 14]] }; // along the street, away from it, height
export const FIXED = [{ p: [1035, 655], w: 16, d: 16, h: 95, turn: 0.33, zone: 'neon' }, { p: [1420, 765], w: 130, d: 60, h: 12, turn: 0.3, zone: 'homes' }, { p: [1185, 398], w: 90, d: 120, h: 9, turn: 0.05, zone: 'homes' }]; // the tower, the big shop, the stadium

// Boxes along both sides of every street inside the ring. They never touch a street, the river or each other
export function buildings(city) {
  const all = [], rand = rng(7), pick = ([a, b]) => a + (b - a) * rand(), cells = new Map(), C = 60, corners = b => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [b.x + i * b.w / 2 * b.cos - j * b.d / 2 * b.sin, b.z + i * b.w / 2 * b.sin + j * b.d / 2 * b.cos]);
  const apart = (a, b) => { for (const q of [a, b]) for (const [x, z] of [[q.cos, q.sin], [-q.sin, q.cos]]) { const A = a.at.map(p => p[0] * x + p[1] * z), B = b.at.map(p => p[0] * x + p[1] * z); if (max(...A) + 0.6 < min(...B) || max(...B) + 0.6 < min(...A)) return true; } return false; };
  function add(b, force) {
    b.cos = cos(b.turn); b.sin = sin(b.turn); b.at = corners(b); if (!city.inside(b.x, b.z)) return false;
    for (let e = 0; e < 4; e++) { const [p, q] = [b.at[e], b.at[(e + 1) % 4]], n = ceil(hypot(p[0] - q[0], p[1] - q[1]) / 3); for (let i = 0; i < n; i++) if (city.room(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) > -0.2) return false; } if (city.room(b.x, b.z) > -0.2) return false;
    if (nearest(b.x, b.z, city.river)[0] < RIVER.half + 4 + hypot(b.w, b.d) / 2) return false;
    const keys = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) keys.push((floor(b.x / C) + i) * 10000 + floor(b.z / C) + j); if (all.some(o => (o.big || force) && !apart(b, o)) || keys.some(k => cells.get(k)?.some(o => !apart(b, o)))) return false;
    const k = floor(b.x / C) * 10000 + floor(b.z / C); cells.has(k) ? cells.get(k).push(b) : cells.set(k, [b]); all.push(b); return true;
  }
  for (const { p, ...f } of FIXED) { const [x, z] = at(p); add({ x, z, ...f, big: true }, true); }
  for (const s of city.streets) if (!['round', 'hill', 'exit', 'gate'].includes(s.name)) for (const side of [1, -1]) {
    let left = 0, gap = 0; for (let i = 1; i < s.line.length; i++) { const [a, b] = [s.line[i - 1], s.line[i]], l = hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l; for (let t = 0; t < l; t += 2, left -= 2) { if (left > 0) continue; const x = a[0] + tx * t, z = a[1] + tz * t, zone = zoneAt(x, z), S = SIZES[zone]; const w = pick(S[0]), d = pick(S[1]), h = pick(S[2]), off = s.half + s.side + d / 2 + 0.5 + (s.name === 'ring' ? 8 : 0), wide = tx * w / 2, deep = tz * w / 2; if (add({ x: x + wide - tz * side * off, z: z + deep + tx * side * off, w, d, h, turn: atan2(tz, tx), zone })) left = w + (rand() < 0.2 ? pick([4, 10]) : 1); } }
  }
  return all;
}
