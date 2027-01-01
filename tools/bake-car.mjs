// Turns a car file from somewhere into a car of the game: names, size, direction and wheel centres as in docs/CAR-MODEL-GUIDE.md.
//   node tools/bake-car.mjs [list | wheels | r34 | ae86 | s14 | rx7 | beetle | hilux | a new kind]     nothing: all of these. A new kind: incoming/<kind>.glb, made as in the guide, see docs/ADD-A-CAR.md. rx7: also the BRZ, it wears the same wheels. list: only show the colours of the AE86 file and where they are
import { existsSync } from 'node:fs'; import { CAR } from '../src/drift/cars.js'; import { read, box, move, pieces, slab, write, copy, FIT, roof, fitWheel, ring, sub, cross, unit, COLOUR } from './car-kit.mjs';
function fit(T, isWheel, length) { // true size, front to +Z, tyres on the ground, 0 in the middle between the axles
  let b = box(T); const s = length / (b.hi[2] - b.lo[2]); move(T, p => p.map(v => v * s), v => v); const names = [...new Set(T.filter(isWheel).map(t => t.part.split('/').slice(0, isWheel.depth).join('/')))];
  const W = names.map(n => T.filter(t => isWheel(t) && t.part.startsWith(n))), mid = W.map(w => box(w).mid), low = Math.min(...W.map(w => box(w).lo[1])), z = (Math.max(...mid.map(m => m[2])) + Math.min(...mid.map(m => m[2]))) / 2, x = box(T).mid[0];
  move(T, p => [p[0] - x, p[1] - low, p[2] - z], v => v); W.forEach(w => { const m = box(w).mid, name = 'wheel_' + (m[2] > 0 ? 'F' : 'R') + (m[0] > 0 ? 'L' : 'R'); w.forEach(t => { t.to = name; }); }); return T;
}
function cutWheels(T, axles, r) { // wheels that are melted into the body: every loose piece that lies inside a wheel. axles: [height, z] of the two
  for (const m of new Set(T.map(t => t.mat))) for (const q of pieces(T.filter(t => t.mat === m))) { const b = box(q), i = axles.findIndex(([y, z]) => Math.hypot(b.mid[1] - y, b.mid[2] - z) < r && b.hi[1] - b.lo[1] < r * 2.2 && b.hi[2] - b.lo[2] < r * 2.4); if (i >= 0 && Math.min(Math.abs(b.lo[0]), Math.abs(b.hi[0])) > 0.4 && b.lo[0] * b.hi[0] > 0) q.forEach(t => { t.part = 'wheel' + i + (b.mid[0] > 0 ? 'L' : 'R'); }); } }
function straighten(W, isTyre) { // a wheel that steers or leans: turned back until the tyre is as narrow as possible
  const tyre = W.filter(isTyre), o = box(tyre).mid, turn = (a, b) => v => { const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = v[2] * Math.cos(a) - v[0] * Math.sin(a); return [x * Math.cos(b) - v[1] * Math.sin(b), x * Math.sin(b) + v[1] * Math.cos(b), z]; }, P = tyre.flatMap(t => t.p.map(p => sub(p, o))), wide = (a, b) => { const f = turn(a, b); let lo = 9, hi = -9; for (const p of P) { const x = f(p)[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); } return hi - lo; };
  let best = [0, 0], w = wide(0, 0); for (let step = 0.16, k = 0; k < 7; k++, step /= 3) { const [a0, b0] = best; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = wide(a0 + i * step, b0 + j * step); if (q < w - 1e-6) { w = q; best = [a0 + i * step, b0 + j * step]; } } }
  const f = turn(...best); move(W, p => f(sub(p, o)).map((v, k) => v + o[k]), f); return best.map(v => (v * 57.3).toFixed(1) + ' degrees').join(' and '); }
// Parts to choose from. Everything in a car's own file is already in its place; the game only shows and hides it: spoiler, exhaust (its own), spoiler_duck, spoiler_street, spoiler_gt, exhaust_single, exhaust_twin
const LIST = process.argv[2] === 'list', want = k => !process.argv[2] || process.argv[2] === k, turn = T => move(T, p => [-p[0], p[1], -p[2]]);
const wings = {}, WING = { street: ['Cube.002|Cube.011', 'paint', 'trim'], gt: ['Cube.004|Cube.013', 'trim', 'paint'] }; let pipe = []; // "Ultimate Car Spoiler Pack" by DevPoly3D and "Exhaust TG001" by Terllok, CC BY 4.0
if (!LIST && !existsSync('incoming/parts/spoilers.glb')) { // the files of their makers are only on the owner's computer: everybody else takes the same parts back off a finished car
  const R = read('assets/cars/r34.glb', false), of = n => R.filter(t => t.part === n), [x, y, z, s] = FIT.r34.single[0]; for (const k in WING) { const T = wings[k] = of('spoiler_' + k), b = box(T), q = 1 / (b.hi[0] - b.lo[0]); move(T, p => [(p[0] - b.mid[0]) * q, (p[1] - b.lo[1]) * q, (p[2] - b.mid[2]) * q], v => v); for (const t of T) t.to = 'spoiler_' + k; }
  pipe = of('exhaust_single'); move(pipe, p => [(p[0] - x) / s, (p[1] - y) / s, (p[2] - z) / s], v => v);
} else if (!LIST) {
  const all = read('incoming/parts/spoilers.glb'); for (const [k, [names, top, side]] of Object.entries(WING)) { const T = wings[k] = all.filter(t => new RegExp('/(' + names + ')(/|$)').test(t.part)); const b = box(T), s = 1 / (b.hi[0] - b.lo[0]); move(T, p => [(p[0] - b.mid[0]) * s, (p[1] - b.lo[1]) * s, (p[2] - b.mid[2]) * s], v => v); for (const t of T) { t.mat = t.mat === 'Material1' ? top : side; t.to = 'spoiler_' + k; } }
  pipe = read('incoming/parts/exhaust.glb'); const b = box(pipe), end = z => box([{ p: pipe.flatMap(t => t.p).filter(p => Math.abs(p[2] - z) < 0.03) }]), thin = z => { const e = end(z); return e.hi[0] - e.lo[0]; }; if (thin(b.hi[2]) < thin(b.lo[2])) turn(pipe); /* the narrow end is the tip and looks back */ const c = box(pipe); move(pipe, p => [p[0] - c.mid[0], p[1] - c.mid[1], p[2] - c.lo[2]], v => v); for (const t of pipe) t.mat = box([t]).mid[2] < 0.05 ? 'burnt' : 'titan';
}
function ducktail(body, w, n = 16) { // a lip that grows out of the boot and follows its back edge
  const S = Array.from({ length: n + 1 }, (_, i) => { const x = (i / n - 0.5) * w + 0.001; let z = -1.6; while (z > -2.4 && roof(body, x, z) - roof(body, x, z - 0.03) < 0.022) z -= 0.01; return [x, z]; }), even = S.map(([x], i) => { const near = S.slice(Math.max(0, i - 1), i + 2).map(q => q[1]).sort((a, b) => a - b); return [x, near[near.length >> 1]]; }); // one odd place in the body does not bend it
  const cut = even.map(([x, z], i) => { const h = 0.085 * Math.min(1, 0.3 + 2.6 * Math.min(i, n - i) / n), y = roof(body, x, z + 0.01); return [[x, roof(body, x, z + 0.17) - 0.004, z + 0.17], [x, roof(body, x, z + 0.08) + h * 0.3, z + 0.08], [x, y + h, z - 0.035], [x, y + h - 0.022, z - 0.04], [x, y - 0.03, z + 0.02]]; }), out = [];
  const face = (...p) => { for (const c of [[0, 1, 2], [0, 2, 3]].slice(0, p.length - 2)) { const q = c.map(i => p[i]), k = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (Math.hypot(...k) > 1e-9) out.push({ to: 'spoiler_duck', mat: 'paint', p: q, n: [unit(k), unit(k), unit(k)] }); } };
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) face(cut[i][k], cut[i + 1][k], cut[i + 1][k + 1], cut[i][k + 1]); for (const [c, turned] of [[cut[0], false], [cut[n], true]]) for (let k = 1; k < 4; k++) face(...(turned ? [c[0], c[k + 1], c[k]] : [c[0], c[k], c[k + 1]]));
  const m = out.reduce((a, t) => a + (t.p[0][1] + t.p[1][1] + t.p[2][1] > 0 && t.p.every(p => p[2] > even[n >> 1][1] + 0.05) ? t.n[0][1] : 0), 0); if (m < 0) for (const t of out) { t.p.reverse(); t.n = t.n.map(v => v.map(a => -a)); } return out; // the top looks up
}
function dress(kind, T) { // its own spoiler and exhaust become parts, then the new ones are put on
  const extras = {}, { wing, high, ...pipes } = FIT[kind], [w, back] = wing || [];
  if (!T.some(t => t.to === 'exhaust')) for (const q of pieces(T.filter(t => t.to === 'body'))) { const { lo, hi, mid } = box(q), to = hi[2] < -1.6 && hi[1] > 0.95 ? 'spoiler' : hi[1] < 0.41 && lo[1] > 0.16 && hi[2] < 0.1 && lo[2] < -1.9 && Math.abs(mid[0]) > 0.2 && Math.abs(mid[0]) < 0.75 && hi[0] - lo[0] < 0.3 ? 'exhaust' : ''; if (to) for (const t of q) t.to = to; }
  const body = T.filter(t => t.to === 'body');
  if (wing) for (const [k, W] of Object.entries(wings)) { const N = copy(W); move(N, p => [p[0] * w, p[1] * w, p[2] * w], v => v); const z = back - (k === 'gt' ? 0.14 : 0.09) - box(N).lo[2]; move(N, p => [p[0], p[1], p[2] + z], v => v);
    const feet = N.flatMap(t => t.p).filter(p => p[1] < 0.02), gaps = feet.map(p => roof(body, p[0], p[2]) - p[1]).filter(v => v > 0.3), y = Math.min(...gaps) - 0.004; if (!gaps.length) throw Error(kind + ': no body under the wing'); move(N, p => [p[0], p[1] + y, p[2]], v => v); T.push(...N); }
  if (wing) T.push(...ducktail(body, w)); for (const [k, list] of Object.entries(pipes)) { const to = 'exhaust_' + k; for (const [x, y, z, s] of list) { const N = copy(pipe); move(N, p => [p[0] * s + x, p[1] * s + y, p[2] * s + z], v => v); for (const t of N) t.to = to; T.push(...N); } extras[to] = { pipes: list.map(p => p.slice(0, 3)) }; }
  console.log(kind, 'parts:', [...new Set(T.map(t => t.to))].filter(n => /^(spoiler|exhaust)/.test(n)).join(', ')); return extras;
}
if (want('wheels')) { // Wheels that fit every car, all in one file: outside to +X, tyre radius 1, width 1. No maker's names or logos. CC BY 4.0, makers in README.md
  const out = [], more = {}, add = (...a) => { const { T, disc } = fitWheel(...a); more[a[0]] = { disc }; console.log('  ', a[0], T.length, 'triangles'); out.push(...T); };
  const P = f => read('incoming/parts/' + f + '.glb');
  add('mesh', P('bbs-rs'), p => [-p[0], p[1], -p[2]], 0, t => /tyre|text/.test(t.mat) ? 'tyre' : /aluminum/.test(t.mat) ? 'lip' : /red|^Material/.test(t.mat) ? 'trim' : 'gold');
  add('cross', P('bbs-lm'), p => [p[1], p[2], p[0]], 0.72, (t, r) => t.mat === 'Material.002' ? r > 0.585 ? 'lip' : 'gold' : 'trim');
  add('six', P('te37').filter(t => /\/Rims|\/Tire/.test(t.part)), p => [p[2], p[1], -p[0]], 0, t => /\/Tire/.test(t.part) ? 'tyre' : 'bronze');
  add('ten', P('work'), p => p, 0, t => /^Tire/.test(t.mat) ? 'tyre' : /^Main/.test(t.mat) ? 'rim' : 'trim');
  add('star', P('star').filter(t => t.mat !== 'BrakeCalliper.003'), p => p, 0, (t, r, x) => r < 0.12 ? 'trim' : r < 0.62 && x < 0.1 ? 'disc' : Math.max(...t.colour) < 70 ? r > 0.7 ? 'tyre' : 'trim' : r > 0.72 ? 'lip' : 'white');
  write('assets/cars/wheels.glb', out, more);
}

if (want('r34')) { // R34 type: "Nissan Skyline R34 GT-R [COLLAB]" by Mitya Petrov, CC BY 4.0
  const T = read('incoming/nissan_skyline_r34_gt-r_collab.glb'); move(T, p => [-p[2], p[1], p[0]]); const w = t => /\/Wheels\//.test(t.part); w.depth = 6; fit(T, w, 4.6);
  const M = { CarPaint: 'paint', Wins: 'glass', Black: 'trim', TLights: 'light_turn', RLights: 'light_tail', RLightsOff: 'light_tail', Gray: 'trim', FLights: 'light_head', Mirror: 'chrome', Plate: 'plate', Chrome: 'chrome', RevLights: 'light_reverse', Caliper: 'caliper', Tyre: 'tyre' };
  for (const t of T) { t.mat = t.to && t.mat === 'CarPaint' ? 'rim' : M[t.mat]; const c = t.part.match(/\/Ca([FR][LR])\//); t.to ??= c ? 'caliper_' + (box([t]).mid[2] > 0 ? 'F' : 'R') + (box([t]).mid[0] > 0 ? 'L' : 'R') : 'body'; }
  write('assets/cars/r34.glb', T, dress('r34', T));
}
if (want('ae86') || LIST) { // AE86 type: "Toyota AE86" by IvOfficial, CC BY 3.0. Every face has one flat colour, so colour and place tell what it is
  let T = read('incoming/ae86-ivofficial/ae86.glb'); const w = t => /\/Wheel\d/.test(t.part); w.depth = 3; fit(T, w, 4.205);
  if (process.argv[2] === 'list') { const by = {}; for (const t of T) (by[(t.to ? 'wheel ' : 'body ') + t.colour] ??= []).push(t); for (const [k, v] of Object.entries(by).sort()) { const b = box(v); console.log(k, v.length, b.lo.map((q, i) => q.toFixed(2) + '..' + b.hi[i].toFixed(2)).join('  ')); } process.exit(); }
  const size = t => Math.max(...[0, 1, 2].map(i => Math.hypot(...sub(t.p[i], t.p[(i + 1) % 3]))));
  T = T.filter(t => { const [x, y, z] = box([t]).mid; return t.to || !(Math.abs(x) < 0.16 && Math.abs(z) > 1.9 && y > 0.48 && y < 0.95 && size(t) < 0.04); }); // the maker's letters are small loose pieces
  for (const t of T) { const [r, g, b] = t.colour, [x, y, z] = box([t]).mid, L = (r + g + b) / 3, warm = r > g * 1.25 && r > 60, cold = b > r * 1.12;
    if (t.to) { t.mat = r - g > 60 && r > 130 && !(g > 80 && b < 90) || b > r && r > 150 ? 'caliper' : warm ? 'trim' : L < 58 ? 'tyre' : 'rim'; if (t.mat === 'caliper') t.to = t.to.replace('wheel', 'caliper'); continue; }
    t.to = 'body'; const plate = Math.abs(x) < 0.2 && Math.abs(z) > 1.95 && size(t) > 0.1 && L > 140 && (z > 0 ? y < 0.45 : y > 0.5 && y < 0.8);
    if (warm && y < 0.45 && Math.abs(z) < 1.5) { t.mat = 'caliper'; t.to = 'caliper_' + (z > 0 ? 'F' : 'R') + (x > 0 ? 'L' : 'R'); }
    else if (warm) t.mat = z > 0 || g > 100 ? 'light_turn' : 'light_tail';
    else if (cold) t.mat = y < 0.45 || L < 85 && size(t) < 0.4 && y < 0.95 && Math.abs(x) > 0.8 ? 'chrome' : L > 120 ? 'glass_2' : 'glass';
    else t.mat = plate ? 'plate' : L > 160 && z < -2 && y > 0.66 && y < 0.78 && Math.abs(x) > 0.3 && Math.abs(x) < 0.55 ? 'light_reverse' : L > 140 ? 'paint' : y < 0.64 ? 'paint_2' : 'trim'; }
  for (const s of [-1, 1]) { const x = [s * 0.57 - 0.15, s * 0.57 + 0.15]; T.push(...slab(s > 0 ? 'popup_L' : 'popup_R', 'paint', x, [0.64, 0.835], [1.58, 1.83], 0.1), ...slab(s > 0 ? 'popup_L' : 'popup_R', 'light_head', [x[0] + 0.025, x[1] - 0.025], [0.71, 0.81], [1.82, 1.84])); } // lights up: it is sunset
  write('assets/cars/ae86.glb', T, dress('ae86', T));
}
let spare; const wheel = t => /^wheel\d/.test(t.part); wheel.depth = 1;
function finish(name, T) { for (const t of T) { const n = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])), m = t.n[0].map((v, k) => v + t.n[1][k] + t.n[2][k]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) { t.p.reverse(); t.n.reverse(); } if (t.mat === 'caliper' && /^wheel/.test(t.to)) t.to = t.to.replace('wheel', 'caliper'); t.to ??= 'body'; } // every face looks outward
  const w = ['FL', 'FR', 'RL', 'RR'].map(k => box(T.filter(t => t.to === 'wheel_' + k))), b = box(T); console.log(name, 'length', (b.hi[2] - b.lo[2]).toFixed(2), 'width', (b.hi[0] - b.lo[0]).toFixed(2), 'height', b.hi[1].toFixed(2), 'axle to axle', (w[0].mid[2] - w[2].mid[2]).toFixed(3), 'tyres', w.map(q => (q.hi[1] - q.lo[1]).toFixed(2) + 'x' + (q.hi[0] - q.lo[0]).toFixed(2) + ' from ' + q.lo[1].toFixed(2)).join(', ')); write(`assets/cars/${name}.glb`, T, dress(name, T)); }
const raw = (T, turn, length) => { move(T, turn); const b = box(T), s = length / (b.hi[2] - b.lo[2]); move(T, p => [(p[0] - b.mid[0]) * s, (p[1] - b.lo[1]) * s, (p[2] - b.mid[2]) * s], v => v); };
if (want('s14')) { // S14 type: "Nissan Silvia S14" by Garage K, CC BY 4.0
  let T = read('incoming/nissan_silvia_s14.glb'); raw(T, p => p, 4.59); cutWheels(T, [[0.29, 1.22], [0.29, -1.3]], 0.3);
  const M = { 'Material.010': 'paint', 'Material.001': 'trim', 'Material.002': 'glass', 'Material.005': 'light_tail', 'Material.003': 'light_turn', 'Material.006': 'light_reverse', 'Material.004': 'light_head', 'Material.007': 'chrome', 'Material.008': 'trim', 'Material.009': 'caliper' }, tall = new Map(); for (const q of pieces(T.filter(t => t.mat === 'Material.001' && wheel(t)))) { const b = box(q); for (const t of q) tall.set(t, b.hi[1] - b.lo[1]); }
  for (const n of ['wheel0L', 'wheel0R', 'wheel1L', 'wheel1R']) console.log('  ', n, 'straightened by', straighten(T.filter(t => t.part === n), t => tall.get(t) > 0.5)); fit(T, wheel, 4.59);
  T = T.filter(t => { const b = box([t]).mid; return !(!t.to && t.mat === 'Material.007' && Math.abs(b[0]) < 0.06) && !(!t.to && t.mat === 'Material.006' && b[2] > 0); }); // the maker's badge, and letters on the tow strap
  for (const t of T) t.mat = !t.to ? M[t.mat] : tall.has(t) ? tall.get(t) > 0.5 ? 'tyre' : 'trim' : t.mat === 'Material.007' ? 'rim' : M[t.mat]; finish('s14', T);
}
if (want('rx7')) { // RX7 type: "Mazda RX7 Stylised" by SheldonJ99, CC BY 4.0. Light and shadow are separate materials there; here both become one paint
  const T = read('incoming/mazda_rx7_stylised.glb').filter(t => !/Floor/.test(t.part)); raw(T, p => [p[2], p[1], -p[0]], 4.28); cutWheels(T, [[0.32, 1.3], [0.32, -1.135]], 0.34);
  const M = { 'Material #6': 'trim', 'Material #8': 'trim', 'Material #7': 'trim', 'Material #9': 'paint', '02 - Default': 'paint', 'Material #17': 'trim', 'Material #1': 'light_tail', 'Material #3': 'glass', 'Material #4': 'glass', 'Material #5': 'glass_2', 'Material #2': 'light_turn', 'Material #14': 'light_head', 'Material #0': 'trim', 'Material #19': 'caliper' }, name = t => t.mat.replace(/_/g, ' ').replace('Material ', 'Material #').replace('02 - Default', '02 - Default'), tyre = new Set(); for (const m of ['Material #6', 'Material #7']) for (const q of pieces(T.filter(t => wheel(t) && name(t) === m))) { const b = box(q); if (b.hi[1] - b.lo[1] > 0.55) q.forEach(t => tyre.add(t)); }
  for (const n of ['wheel0L', 'wheel0R', 'wheel1L', 'wheel1R']) console.log('  ', n, 'straightened by', straighten(T.filter(t => t.part === n), t => tyre.has(t))); fit(T, wheel, 4.28);
  for (const t of T) { const m = name(t), b = box([t]).mid; if (!M[m]) throw Error('unknown material ' + t.mat); t.mat = !t.to ? M[m] : tyre.has(t) ? 'tyre' : m === 'Material #1' || m === 'Material #19' ? 'caliper' : m === 'Material #9' ? 'rim' : 'trim'; }
  for (const q of pieces(T.filter(t => !t.to))) { const b = box(q); if (b.lo[1] > 0.55 && b.hi[1] < 0.85 && b.lo[2] > 1.4 && Math.abs(b.mid[0]) > 0.35 && b.hi[0] - b.lo[0] < 0.4) q.forEach(t => { t.to = b.mid[0] > 0 ? 'popup_L' : 'popup_R'; }); }
  finish('rx7', T);
  spare = T.filter(t => /^(wheel|caliper)_/.test(t.to)); // the BRZ gets these wheels too
}
if (want('rx7')) { // BRZ type: "VEHICLE - SUBARU BRZ ROCKET BUNNY" by thcyrax, Sketchfab Standard licence. One small picture of plain colours paints all of it
  let T = read('incoming/vehicle_-_subaru_brz_rocket_bunny.glb'); for (const t of T) { const m = t.part.match(/\/([FR])([LR])W\.001/); if (m) t.part = 'wheel' + (m[1] === 'F' ? 0 : 1) + m[2]; } for (const n of ['wheel0L', 'wheel0R', 'wheel1L', 'wheel1R']) console.log('  ', n, 'straightened by', straighten(T.filter(t => t.part === n), () => true)); fit(T, wheel, 4.46);
  const big = new Set(); /* windows and their frames are one piece; the frames are the narrow triangles */ for (const q of pieces(T.filter(t => !t.to && t.mat === 'Vehicle' && t.uv[1] < 0.125 && t.uv[0] >= 0.25 && t.uv[0] < 0.375))) { const b = box(q); if (b.lo[1] > 0.7 && b.hi[2] - b.lo[2] > 1) q.forEach(t => { const [a, c, d] = [0, 1, 2].map(k => Math.hypot(...sub(t.p[k], t.p[(k + 1) % 3]))), area = Math.hypot(...cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0]))); if (area / Math.max(a, c, d) > 0.07) big.add(t); }); }
  for (const t of T) { const [x, y, z] = box([t]).mid, u = t.uv[0] * 16, top = t.uv[1] * 16 < 2;
    if (t.mat === 'Matricula') t.mat = 'plate';
    else if (!top) t.mat = 'paint'; else if (u < 4) t.mat = 'trim'; else if (u < 6) t.mat = big.has(t) ? 'glass' : 'trim'; else if (u < 8) t.mat = z > 0 ? 'light_head' : 'light_reverse'; else t.mat = u < 12 ? 'light_turn' : 'light_tail'; }
  // its own wheels are plain discs: the ones of the RX7 type take their place, tyre on tyre, outer side level with the old one
  const own = T.filter(t => t.to), corner = t => t.to.slice(-2); T = T.filter(t => !t.to); for (const k of ['FL', 'FR', 'RL', 'RR']) { const a = box(own.filter(t => corner(t) === k)), W = structuredClone(spare.filter(t => corner(t) === k)), b = box(W.filter(t => t.mat === 'tyre')), s = (a.hi[1] - a.lo[1]) / (b.hi[1] - b.lo[1]), out = a.mid[0] > 0 ? 'hi' : 'lo'; move(W, p => [(p[0] - b[out][0]) * s + a[out][0], (p[1] - b.mid[1]) * s + a.mid[1], (p[2] - b.mid[2]) * s + a.mid[2]], v => v); T.push(...W); }
  finish('brz', T);
}
function borrowBrakes(T) { // the ones of the RX7 type, for a car that has none
  const R = read('assets/cars/rx7.glb', false), of = (list, k) => list.filter(t => t.to === k); for (const t of R) t.to = t.part; for (const k of ['FL', 'FR', 'RL', 'RR']) { const a = box(of(T, 'wheel_' + k)), b = box(of(R, 'wheel_' + k)), C = of(R, 'caliper_' + k), s = (a.hi[1] - a.lo[1]) / (b.hi[1] - b.lo[1]); move(C, p => p.map((v, i) => (v - b.mid[i]) * s + a.mid[i]), v => v); T.push(...C); } }
if (want('beetle')) { // Beetle type: a bought-in model, made lighter by the owner of this game, see README.md, already as in docs/CAR-MODEL-GUIDE.md. It has no brakes, so it gets the ones of the RX7 type
  const T = read('incoming/CarModeling/Bettle/beetle_v4.glb'), red = COLOUR.light_tail; for (const t of T) { const n = t.part.split('/').find(s => /^(wheel_|spoiler|exhaust)/.test(s)); t.to = n ?? 'body'; if (t.mat === 'rim') t.mat = 'dark'; if (t.mat === 'trim' && t.p.every(([x, y, z]) => x < -0.75 && y > 0.79 && y < 0.94 && z > -1.3 && z < -1.06)) t.mat = 'paint'; /* the fuel flap: in body colour */ } COLOUR.light_tail = [1, 0.2, 0.12]; // only here: brighter, or they would disappear in its red paint
  borrowBrakes(T);
  finish('beetle', T); COLOUR.light_tail = red;
}
if (want('hilux')) { // Pickup: made by the owner of this game from their own photos, already as in docs/CAR-MODEL-GUIDE.md. Its exhaust is only a point, so it gets a short plain pipe there
  const T = read('incoming/CarModeling/Hilux 1989/hilux.glb'); for (const t of T) { t.to = t.part.split('/').find(s => /^wheel_/.test(s)) ?? 'body'; if (t.mat === 'rim') t.mat = 'dark'; }
  const pipe = [...ring('chrome', [[0, 0.042], [0.5, 0.042]], 12), ...ring('trim', [[0.499, 0.036], [0.499, 0.001]], 12)]; move(pipe, p => [p[2] - 0.52, p[1] + 0.69, -2.12 - p[0]], v => [v[2], v[1], -v[0]]); for (const t of pipe) t.to = 'exhaust'; T.push(...pipe);
  finish('hilux', T);
}
const NEW = process.argv[2]; if (NEW && !LIST && !['wheels', 'r34', 'ae86', 's14', 'rx7', 'beetle', 'hilux'].includes(NEW)) { // any other car: incoming/<kind>.glb, already as in docs/CAR-MODEL-GUIDE.md
  if (!CAR[NEW] || !FIT[NEW]) throw Error(NEW + ' needs a line in CAR (src/drift/cars.js) and one in FIT (tools/car-kit.mjs) first, see docs/ADD-A-CAR.md'); const T = read(`incoming/${NEW}.glb`, false), no = CAR[NEW].without || [];
  for (const t of T) { const n = t.part.split('/').find(s => /^(wheel|caliper)_[FR][LR]$|^spoiler$|^exhaust(_\d)?$/.test(s)); t.to = n?.replace(/^(exhaust).*/, '$1') ?? 'body'; }
  const odd = [...new Set(T.map(t => t.mat))].filter(m => !COLOUR[m]); if (odd.length) throw Error(`these materials have no name the game knows: ${odd.map(m => m ?? '(none)').join(', ')}. Known: ${Object.keys(COLOUR).join(', ')}`);
  for (const k of ['FL', 'FR', 'RL', 'RR']) { const W = T.filter(t => t.to === 'wheel_' + k); if (!W.length) throw Error('no object called wheel_' + k); const m = box(W).mid; if (m[2] > 0 !== (k[0] === 'F') || m[0] > 0 !== (k[1] === 'L')) throw Error(`wheel_${k} is at x ${m[0].toFixed(2)}, z ${m[2].toFixed(2)}: the front has to face +Z, and left is +X`); }
  if (!T.some(t => t.to === 'exhaust')) for (const [x, y, z] of CAR[NEW].pipes) { const P = [...ring('chrome', [[0, 0.042], [0.5, 0.042]], 12), ...ring('trim', [[0.499, 0.036], [0.499, 0.001]], 12)]; move(P, p => [p[2] + x, p[1] + y, z + 0.5 - p[0]], v => [v[2], v[1], -v[0]]); for (const t of P) t.to = 'exhaust'; T.push(...P); } // no pipe of its own: a plain one
  if (!no.includes('brakes') && !T.some(t => /^caliper/.test(t.to))) borrowBrakes(T);
  for (const k of ['FL', 'FR', 'RL', 'RR']) { const C = T.filter(t => t.to === 'caliper_' + k), R = T.filter(t => t.to === 'wheel_' + k && t.mat === 'rim'); if (!C.length || !R.length) continue; const s = k[1] === 'L' ? 1 : -1, x = b => s > 0 ? b.hi[0] : -b.lo[0], r = box(R), out = x(box(C)) - (s > 0 ? r.lo[0] : -r.hi[0]) + 0.004; if (out > 0) move(C, p => [p[0] - s * out, p[1], p[2]], v => v); } // behind the whole dish of its own wheel: on a flat hubcap it would show through
  finish(NEW, T);
  const a = box(T.filter(t => t.to === 'wheel_FL')), b = box(T.filter(t => t.to === 'wheel_RL')); console.log(`measured, for src/drift/cars.js: spec: { base: ${(a.mid[2] - b.mid[2]).toFixed(2)}, tyre: ${((b.hi[1] - b.lo[1]) / 2).toFixed(3)}, rear: ${(-b.mid[2]).toFixed(2)}, half: ${b.mid[0].toFixed(2)} }`);
}
