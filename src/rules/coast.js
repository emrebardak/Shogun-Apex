// The coast road as numbers: a line and heights made here, no map data. Section 13 of docs/PLAN.md. No graphics in here.
//   makeCoast() gives { road, land, harbour, houses, tower, river, sea, jumps, where }. road comes from makeRoad, so s, d, find, hold and the rest are the same as on every other road.
// x is east, z is south, y is metres above the sea. The sketch of the owner has its own pixels; at() brings them into metres.
import { makeRoad } from './road.js'; import { noise } from '../world/land.js'; import { placeHarbour } from './harbour.js'; import { placeShoreside } from './shoreside.js';
const { abs, min, max, hypot, atan2, sign, round, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, at = ([x, y]) => [(x - 90) * 1.85, (y - 455) * 1.85];
export const STEP = 2, CELL = 5, START = 80, FINISH = 5030, BRIDGE = [3420, 3820]; // CELL: metres between two points of the ground
// The line, in driving order
const P = [[-74,15],[0,0],[93,-31],[170,-35],[231,13],[287,83],[361,105],[422,61],[481,13],[551,28],[620,35],[685,-17],[655,-92],[570,-135],[511,-203],[518,-265],[564,-265],[596,-203],[642,-172],[679,-216],[648,-287],[577,-324],[551,-387],[485,-424],[437,-494],[472,-557],[551,-538],[601,-483],[666,-498],[722,-464],[729,-394],[792,-357],[851,-350],[877,-290],[847,-228],[897,-172],[995,-191],[1021,-133],[956,-92],[875,-55],[838,13],[857,93],[897,157],[966,209],[1055,216],[1134,172],[1178,93],[1234,22],[1323,-9],[1388,-68],[1428,-148],[1508,-203],[1610,-198],[1684,-129],[1706,-28],[1732,65],[1795,120],[1869,94],[1909,24],[1883,-50],[1924,-117],[1994,-146],[2031,-207],[2002,-268],[1933,-287],[1850,-294],[1758,-298]];
const HEIGHT = [[0, 40], [520, 43], [950, 50], [1600, 76], [1830, 90], [2050, 90], [3140, 7], [3420, 6], [3600, 13], [3820, 18], [4180, 30], [4450, 30], [4780, 26], [5000, 30], [6000, 30]]; // s, metres above the sea
const WIDTH = [[0, 5], [1020, 6.5], [1525, 5], [1695, 6.5], [1985, 5], [2620, 6.5], [2785, 5.5], [3820, 7], [4290, 6], [4785, 6.5], [5040, 6]]; // from s on: half the road. The change takes 40 m
const PLACES = [['Cliff sweepers', 0], ['Canyon', 950], ['Fishing village', 2800], ['Bridge', 3420], ['Long drift bend', 3820], ['Headland', 4290]];
export const LIGHT = [2085, -250, 30]; // the lighthouse: x, z, and how high its rock is
export const SUN = 2, BEACH = [1642, -78, 52]; // where the evening sun stands (0 north, a quarter turn is east): over the sea. BEACH: x, z and size of the sand in the bay of the long bend
export const JUMPS = [['Start', START], ['Canyon', 960], ['Top', 1760], ['Village', 2810], ['Bridge', 3400], ['Long drift bend', 3800], ['Lighthouse', 4700]];
// What the land may do beside the road: [from s, to s, side (1 left, -1 right), kind]. Everywhere else rock rises
const SIDES = [[0, 930, -1, 'sea'], [2800, 3440, 1, 'harbour'], [2840, 3440, -1, 'town'], [3800, 5300, -1, 'sea'], [1405, 1760, -1, 'gorge'], [1896, 2050, -1, 'gorge']]; // gorge: here the rock is open and you look down on the river
// The edge of the sea on the sketch, from west to east, with the harbour (23 to 34): it goes below the bridge twice
const SHORE = [[-400,540],[-60,525],[40,520],[90,512],[140,492],[178,490],[205,512],[235,545],[285,560],[335,545],[372,512],[410,520],[450,512],[485,520],[500,545],[508,575],[545,605],[610,622],[665,625],[705,612],[742,575],[738,545],[718,522],[691,531],[653,553],[618,548],[591,524],[580,490],[578,462],[592,440],[622,425],[660,420],[700,408],[740,402],[780,400],[815,395],[853,392],[872,405],[905,385],[940,385],[970,400],[985,430],[992,470],[1000,510],[1025,548],[1062,558],[1105,545],[1140,520],[1155,475],[1142,440],[1160,418],[1195,408],[1222,370],[1228,320],[1215,275],[1180,262],[1140,264],[1105,258],[1080,225],[1068,170],[1080,110],[1130,70],[1170,30],[1185,-60],[1200,-400],[2200,-400],[2200,1300],[-400,1300]].map(at);
// The small river: where it runs on the sketch, and the height of its water. Between the third and the fourth point it falls 19 m: the waterfall. It reaches the sea west of the village, so it never meets the road
const RIVER = [[368,190,80],[395,222,77],[425,250,74],[456,273,72],[459.5,275.5,53],[492,300,41],[508,330,30],[508,370,20],[505,410,11],[500,450,5],[498,490,1],[492,530,-2]].map(([x, y, h]) => [...at([x, y]), h]);

const even = (C, step) => { const o = [C[0]]; let rest = step; for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], l = hypot(b[0] - a[0], b[1] - a[1]); let u = 0; while (l - u >= rest) { u += rest; o.push([a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l]); rest = step; } rest -= l - u; } return o; };
const blur = (a, r) => a.map((_, i) => { let s = 0, w = 0; for (let k = -2 * r; k <= 2 * r; k++) { const g = Math.exp(-k * k / (r * r)); s += g * a[clamp(i + k, 0, a.length - 1)]; w += g; } return s / w; }); // the same as in tools/bake-road.mjs
function makeLine() {
  const Q = [P[0], ...P, P.at(-1)]; let C = []; for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, d] = Q.slice(i - 1, i + 3); for (let j = 0; j < 30; j++) { const t = j / 30; C.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); } }
  C = even(C, STEP); for (let n = 0; n < 160; n++) C = C.map((p, i) => i && i < C.length - 1 ? [0, 1].map(q => (C[i - 1][q] + 2 * p[q] + C[i + 1][q]) / 4) : p); C = even(C, STEP);
  const N = C.length, bend = blur(C.map((p, i) => { if (i < 2 || i > N - 3) return 0; const a = C[i - 2], b = C[i + 2], x = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), m = hypot(p[0] - a[0], p[1] - a[1]) * hypot(b[0] - p[0], b[1] - p[1]) * hypot(b[0] - a[0], b[1] - a[1]); return m ? -2 * x / m : 0; }), 2); // positive: to the left
  const half = C.map((_, i) => WIDTH.reduce((h, [s, w], k) => h + (k ? (w - WIDTH[k - 1][1]) * soft((i * STEP - s) / 40 + 0.5) : w), 0)), tilt = blur(bend.map(k => clamp(k * 1.6, -0.075, 0.075)), 6); // the inside of a bend lies lower
  const y = blur(C.map((_, i) => { const s = i * STEP, k = HEIGHT.findIndex(h => h[0] > s), [a, b] = [HEIGHT[k - 1], HEIGHT[k]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); }), 15); // straight pieces with soft corners: a curve through the heights would be steeper in the middle
  return { line: { x: C.map(p => p[0]), z: C.map(p => p[1]), bend, half, tilt, step: STEP, start: START, finish: FINISH, park: false, bridge: false }, y };
}

const far2 = (x, z) => Math.sqrt(x * x + z * z); // the same as hypot, several times faster: land() is asked a hundred thousand times
const nearest = (L, x, z) => { let best = 1e9, h = 0, k = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), q = far2(x - a[0] - ux * t, z - a[1] - uz * t); if (q < best) { best = q; k = i; h = a[2] + (b[2] - a[2]) * t; } } return [best, h, k]; };
const COAST = [...SHORE, SHORE[0]], inSea = (x, z) => { let on = false; for (let i = 1; i < COAST.length; i++) { const a = COAST[i - 1], b = COAST[i]; if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) on = !on; } return on; };
// The land as it would be without a road: a slope up from the sea, steep rock, then hills, with the valley of the river cut into it
function wild(x, z) {
  const far = nearest(COAST, x, z)[0], head = soft((x - 1560) / 80) * soft((z + 450) / 110); if (inSea(x, z)) return -min(8, far * 0.8); const [r, water] = nearest(RIVER, x, z), rough = noise(x * 0.012, z * 0.012) - 0.5;
  const beach = z < -30 ? soft((x - 972) / 14) * soft((1212 - x) / 26) : 0, shelf = beach && min(0.3 * far, 2.4 + 0.03 * far) + 2.2 * max(0, far - 23) + 90 * (1 - beach); // north of the harbour: room for one row of houses below the hill
  const hill = 0.75 * min(far, 45) + 1.6 * clamp(far - 45, 0, 28) + 0.38 * clamp(far - 73, 0, 190) + 0.08 * max(0, far - 263) + rough * min(46, far * 0.4), flat = 32 + rough * 7; // the headland is low and flat, so the lighthouse can be seen over it from far away
  return min(hill - head * max(0, hill - flat), water - 1.6 + 0.95 * max(0, r - 5), beach ? shelf : 1e9);
}

export function makeCoast() {
  const { line, y } = makeLine(), N = line.x.length, door = (() => { let d = 1e9, k = 0; for (let i = 0; i < N; i++) { const q = hypot(line.x[i] - LIGHT[0], line.z[i] - LIGHT[1]); if (q < d) { d = q; k = i; } } const u = [(LIGHT[0] - line.x[k]) / d, (LIGHT[1] - line.z[k]) / d], e = line.half[k] + 4; return { s: k * STEP, y: y[k] - 0.3, from: [line.x[k] + u[0] * e, line.z[k] + u[1] * e], to: [LIGHT[0] - u[0] * 13, LIGHT[1] - u[1] * 13] }; })(), /* the path to the lighthouse */ BACK = 3, MOST = 200, segs = [], blocks = []; // pieces of 6 m, in groups, so that a question only looks at what is near
  const kindOf = (s, side) => SIDES.find(q => s >= q[0] && s < q[1] && q[2] === side)?.[3] || 'rock';
  for (let i = 0; i < N - 1; i += BACK) { const j = min(N - 1, i + BACK), s = (i + j) / 2 * STEP; segs.push({ x: line.x[i], z: line.z[i], ux: line.x[j] - line.x[i], uz: line.z[j] - line.z[i], y: y[i], y2: y[j], h: line.half[i], h2: line.half[j], over: s > BRIDGE[0] + 3 && s < BRIDGE[1] - 3, left: kindOf(s, 1), right: kindOf(s, -1), wild: max(soft((2130 - s) / 100), soft((s - 3830) / 60)), deep: soft((s - 940) / 80) * soft((2130 - s) / 100), first: !i, last: j === N - 1 }); }
  for (let i = 0; i < segs.length; i += 24) { const S = segs.slice(i, i + 24), m = S[S.length >> 1]; blocks.push({ S, x: m.x, z: m.z, r: max(...S.map(q => hypot(q.x - m.x, q.z - m.z))) + 15 }); }
  const bank = y => 1.2 + 3.8 * soft((12.5 - y) / 3); // where the road is low the harbour ends at a steep sea wall, higher up at a slope
  // How high the ground may stand above the road, e metres outside its edge
  const UP = { rock: (e, h, q, n) => { const top = 6 + 5 * q.deep; return (1.6 * clamp(e - 1.2, 0, top) + 0.75 * max(0, e - 1.2 - top)) * (1 + q.wild * (n - 0.42) * 1.5); } /* in the canyon the walls are higher; n: here more, there less, or it would be a ditch cut by a machine */, gorge: e => -0.66 * clamp(e - 1.8, 0, 24) + 2 * max(0, e - 34), sea: e => -0.7 * clamp(e - 2, 0, 28) + 2 * max(0, e - 40), harbour: (e, y) => max(2.2 - y, -bank(y) * max(0, e - 1.3)) + 1.5 * max(0, e - 90), yard: e => 0.02 * e + 0.5 * max(0, e - 26) /* behind the end of the road */, town: e => 0.08 * e + 0.2 * max(0, e - 14) + 1.2 * max(0, e - 58) }; // the village climbs the hill, row by row
  // Height of the ground. Every piece of road near by allows a height between two slopes, so at the edge of each road the ground is exactly as high as the road, and between two legs it goes over softly.
  // grid: for the points of the large net. Close to a road they lie deep below it, because the net is too coarse there; the strips beside the road cover that
  const shoreOf = (x, z) => { const [r, water] = nearest(RIVER, x, z); return r > 40 ? -1e9 : water - 1.6 + (r < 9 ? 0.95 * max(0, r - 5) : 3.8 - 1.2 * (r - 9)); }; // where the canyon is cut open beside the road, the stream keeps its banks
  const rockOf = (x, z, near) => { const { from: a, to: b } = door, ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1); return max(LIGHT[2] - 1.2 * max(0, near - 15), door.y + (LIGHT[2] - door.y) * t - 1.1 * max(0, hypot(x - a[0] - ux * t, z - a[1] - uz * t) - 3)); };
  function land(x, z, grid = false) {
    let lo = -1e9, hi = 1e9, low = 1e9; const n = noise(x * 0.045 + 11, z * 0.045) * 0.75 + noise(x * 0.16, z * 0.16 + 5) * 0.25; for (const b of blocks) { if (far2(x - b.x, z - b.z) - b.r > MOST) continue; for (const q of b.S) {
      const t = ((x - q.x) * q.ux + (z - q.z) * q.uz) / (q.ux * q.ux + q.uz * q.uz), u = clamp(t, 0, 1), ex = x - q.x - q.ux * u, ez = z - q.z - q.uz * u, e = far2(ex, ez) - q.h - (q.h2 - q.h) * u, h = q.y + (q.y2 - q.y) * u; if (e > MOST) continue;
      if (e < CELL * 1.45 && !(q.first && t < 0) && !(q.last && t > 1)) low = min(low, h - 2.5); if (q.over) continue;
      const kind = q.last && t > 1 ? 'yard' : ex * q.uz - ez * q.ux > 0 ? q.left : q.right; lo = max(lo, h - (kind === 'harbour' ? bank(h) + 0.05 : 1.25) * max(0, e - (kind === 'yard' ? 24 : 1.5))); if (kind === 'rock' || kind === 'yard' || e < 2 || t > -0.7 && t < 1.7) hi = min(hi, h + UP[kind](max(0, e), h, q, n)); } } /* the other kinds only count straight beside their piece of road, or the harbour would pull down the far side of its own bend */
    const near = far2(x - LIGHT[0], z - LIGHT[1]), v = max(min(wild(x, z), hi), lo, near < 70 ? rockOf(x, z, near) : -1e9, x < 800 && z < -250 ? shoreOf(x, z) : -1e9); /* the rock of the lighthouse */ if (grid && hypot(x - BEACH[0], z - BEACH[1]) < BEACH[2] + 20 && inSea(x, z)) return max(v, 1 - 0.2 * nearest(COAST, x, z)[0] - 0.25 * max(0, hypot(x - BEACH[0], z - BEACH[1]) - BEACH[2])); return grid ? min(v - 0.15, low) : v;
  }
  const bare = makeRoad(line, { y, left: [], right: [] }), beside = side => blur(y.map((h, i) => [5, 9].reduce((q, e) => { const p = bare.point(i * STEP, side * (line.half[i] + e)); return q + (land(p[0], p[2]) - h) / 2; }, 0)), 6);
  const road = makeRoad(line, { y, left: beside(1), right: beside(-1) });

  const harbour = placeHarbour({ road, land, shore: SHORE, inSea, bridge: BRIDGE });
  const tower = { x: LIGHT[0], z: LIGHT[1], y: LIGHT[2], w: 10.2, d: 14, h: 27, turn: 0 };
  const shore = placeShoreside({ road, land, shore: SHORE, river: RIVER, inSea, sun: [Math.sin(SUN), -Math.cos(SUN)], light: LIGHT, lane: door, out: harbour });
  return { road, land, harbour, shore, houses: harbour.houses, tower, river: RIVER, sea: SHORE, jumps: JUMPS, where: s => PLACES.findLast(p => s >= p[1])?.[0] || PLACES[0][0], box: [-400, -1000, 2400, 420] };
}
