// Turns a car file from somewhere into a car of the game: names, size, direction and wheel centres as in docs/CAR-MODEL-GUIDE.md.
//   node tools/bake-car.mjs [list | wheels | r34 | ae86 | s14 | rx7]     nothing: all of them. rx7: also the BRZ, it wears the same wheels. list: only show the colours of the AE86 file and where they are
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const local = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1]; };
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

function read(file) { // every triangle in world space, with the names of its part and material, and its colour
  const b = fs.readFileSync(file), n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), bin = 28 + n, out = []; let pic;
  if (g.images) { const v = g.bufferViews[g.images[0].bufferView]; const r = spawnSync('ffmpeg', ['-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { input: b.subarray(bin + v.byteOffset, bin + v.byteOffset + v.byteLength), maxBuffer: 1e8 }); pic = r.stdout; pic.size = Math.sqrt(pic.length / 3); }
  const get = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], T = { 5126: ['readFloatLE', 4], 5125: ['readUInt32LE', 4], 5123: ['readUInt16LE', 2] }[a.componentType], k = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], st = v.byteStride || T[1] * k, at = bin + (v.byteOffset || 0) + (a.byteOffset || 0); return Array.from({ length: a.count }, (_, j) => Array.from({ length: k }, (_, c) => b[T[0]](at + j * st + c * T[1]))); };
  const walk = (i, m, path) => { const x = g.nodes[i], w = mul(m, local(x)), p = [...path, x.name || '']; if (x.mesh !== undefined) for (const q of g.meshes[x.mesh].primitives) {
    const P = get(q.attributes.POSITION).map(v => [0, 1, 2].map(r => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r])), N = get(q.attributes.NORMAL).map(v => unit([0, 1, 2].map(r => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2]))), UV = pic && get(q.attributes.TEXCOORD_0), I = q.indices === undefined ? P.map((_, j) => j) : get(q.indices).flat();
    for (let j = 0; j < I.length; j += 3) { const t = [I[j], I[j + 1], I[j + 2]]; let colour, at; if (pic) { const uv = [0, 1].map(c => t.reduce((s, k) => s + UV[k][c], 0) / 3), S = pic.size, px = (Math.min(S - 1, Math.max(0, uv[1] * S | 0)) * S + Math.min(S - 1, Math.max(0, uv[0] * S | 0))) * 3; colour = [...pic.subarray(px, px + 3)]; at = uv; }
      out.push({ part: p.join('/'), mat: g.materials[q.material].name, colour, uv: at, p: t.map(k => P[k]), n: t.map(k => N[k]) }); } }
    (x.children || []).forEach(c => walk(c, w, p)); };
  g.scenes[g.scene || 0].nodes.forEach(i => walk(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], [])); return out;
}
const box = T => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const t of T) for (const p of t.p) p.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); return { lo, hi, mid: lo.map((v, k) => (v + hi[k]) / 2) }; };
const move = (T, f, d = f) => { for (const t of T) { t.p = t.p.map(f); t.n = t.n.map(v => unit(d(v))); } };

function fit(T, isWheel, length) { // true size, front to +Z, tyres on the ground, 0 in the middle between the axles
  let b = box(T); const s = length / (b.hi[2] - b.lo[2]); move(T, p => p.map(v => v * s), v => v); const names = [...new Set(T.filter(isWheel).map(t => t.part.split('/').slice(0, isWheel.depth).join('/')))];
  const W = names.map(n => T.filter(t => isWheel(t) && t.part.startsWith(n))), mid = W.map(w => box(w).mid), low = Math.min(...W.map(w => box(w).lo[1])), z = (Math.max(...mid.map(m => m[2])) + Math.min(...mid.map(m => m[2]))) / 2, x = box(T).mid[0];
  move(T, p => [p[0] - x, p[1] - low, p[2] - z], v => v); W.forEach(w => { const m = box(w).mid, name = 'wheel_' + (m[2] > 0 ? 'F' : 'R') + (m[0] > 0 ? 'L' : 'R'); w.forEach(t => { t.to = name; }); }); return T;
}
const pieces = T => { // groups of triangles that touch each other
  const id = new Map(), up = [], find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, key = p => p.map(v => Math.round(v * 2000)).join(), at = p => { const k = key(p); if (!id.has(k)) { id.set(k, up.length); up.push(up.length); } return id.get(k); }, out = new Map();
  for (const t of T) { const [a, b, c] = t.p.map(at); up[find(a)] = find(b); up[find(b)] = find(c); } for (const t of T) { const r = find(at(t.p[0])); if (!out.has(r)) out.set(r, []); out.get(r).push(t); } return [...out.values()]; };
function cutWheels(T, axles, r) { // wheels that are melted into the body: every loose piece that lies inside a wheel. axles: [height, z] of the two
  for (const m of new Set(T.map(t => t.mat))) for (const q of pieces(T.filter(t => t.mat === m))) { const b = box(q), i = axles.findIndex(([y, z]) => Math.hypot(b.mid[1] - y, b.mid[2] - z) < r && b.hi[1] - b.lo[1] < r * 2.2 && b.hi[2] - b.lo[2] < r * 2.4); if (i >= 0 && Math.min(Math.abs(b.lo[0]), Math.abs(b.hi[0])) > 0.4 && b.lo[0] * b.hi[0] > 0) q.forEach(t => { t.part = 'wheel' + i + (b.mid[0] > 0 ? 'L' : 'R'); }); } }
function straighten(W, isTyre) { // a wheel that steers or leans: turned back until the tyre is as narrow as possible
  const tyre = W.filter(isTyre), o = box(tyre).mid, turn = (a, b) => v => { const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = v[2] * Math.cos(a) - v[0] * Math.sin(a); return [x * Math.cos(b) - v[1] * Math.sin(b), x * Math.sin(b) + v[1] * Math.cos(b), z]; }, P = tyre.flatMap(t => t.p.map(p => sub(p, o))), wide = (a, b) => { const f = turn(a, b); let lo = 9, hi = -9; for (const p of P) { const x = f(p)[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); } return hi - lo; };
  let best = [0, 0], w = wide(0, 0); for (let step = 0.16, k = 0; k < 7; k++, step /= 3) { const [a0, b0] = best; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = wide(a0 + i * step, b0 + j * step); if (q < w - 1e-6) { w = q; best = [a0 + i * step, b0 + j * step]; } } }
  const f = turn(...best); move(W, p => f(sub(p, o)).map((v, k) => v + o[k]), f); return best.map(v => (v * 57.3).toFixed(1) + ' degrees').join(' and '); }
const slab = (part, mat, [x0, x1], [y0, y1], [z0, z1], tip = 0) => { // a box; tip: how much lower the back is
  const c = (i, j, k) => [i ? x1 : x0, (j ? y1 : y0) - (k ? 0 : j * tip), k ? z1 : z0], q = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]];
  return q.flatMap(f => { const v = f.map(a => c(...a)), n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0]))); return [[0, 1, 2], [0, 2, 3]].map(i => ({ to: part, mat, p: i.map(k => v[k]), n: [n, n, n] })); });
};
const COLOUR = { paint: [0.86, 0.88, 0.87], paint_2: [0.03, 0.035, 0.045], glass: [0.03, 0.045, 0.075], glass_2: [0.1, 0.17, 0.26], light_head: [1, 0.93, 0.75], light_tail: [0.6, 0.02, 0.02], light_turn: [0.9, 0.3, 0.03], light_reverse: [0.8, 0.8, 0.8], trim: [0.02, 0.022, 0.03], chrome: [0.45, 0.47, 0.5], rim: [0.5, 0.52, 0.55], tyre: [0.018, 0.019, 0.024], plate: [0.8, 0.8, 0.78], caliper: [0.6, 0.04, 0.03], gold: [0.72, 0.42, 0.08], bronze: [0.36, 0.19, 0.08], white: [0.82, 0.83, 0.84], lip: [0.66, 0.68, 0.72], disc: [0.2, 0.21, 0.23], titan: [0.5, 0.46, 0.42], burnt: [0.16, 0.12, 0.5] };
function write(file, T, extras = {}) { // one node for each part, one primitive for each material. extras: more about a part, by its name
  const parts = [...new Set(T.map(t => t.to))], mats = [...new Set(T.map(t => t.mat))], bufs = [], g = { asset: { version: '2.0', generator: 'Touge bake-car' }, scene: 0, scenes: [{ nodes: parts.map((_, i) => i) }], nodes: [], meshes: [], accessors: [], bufferViews: [], materials: mats.map(m => ({ name: m, pbrMetallicRoughness: { baseColorFactor: [...(COLOUR[m] || [1, 0, 1]), 1], metallicFactor: 0, roughnessFactor: 0.6 } })) }; let at = 0;
  const put = (d, more) => { const b = Buffer.from(new (more?.type === 'SCALAR' ? Uint32Array : Float32Array)(d).buffer); bufs.push(b); g.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: b.length }); at += b.length; g.accessors.push({ bufferView: g.bufferViews.length - 1, componentType: 5126, type: 'VEC3', count: d.length / (more?.type === 'SCALAR' ? 1 : 3), ...more }); return g.accessors.length - 1; };
  for (const p of parts) { const t = T.filter(x => x.to === p), wheel = /^wheel_/.test(p), hub = /^caliper_/.test(p) && box(T.filter(x => x.to === p.replace('caliper', 'wheel'))).mid, o = wheel ? box(t).mid : hub || [0, 0, 0];
    g.nodes.push({ name: p, mesh: g.meshes.length, translation: o, extras: extras[p] }); g.meshes.push({ name: p, primitives: mats.filter(m => t.some(x => x.mat === m)).map(m => { const q = t.filter(x => x.mat === m), P = [], N = [], I = [], seen = new Map(), b = box(q.map(x => ({ p: x.p.map(v => sub(v, o)) }))); // corners that are the same are stored once
      for (const x of q) x.p.forEach((v, i) => { const a = sub(v, o).map(Math.fround), n = x.n[i].map(Math.fround), k = a + '|' + n; if (!seen.has(k)) { seen.set(k, seen.size); P.push(...a); N.push(...n); } I.push(seen.get(k)); });
      return { attributes: { POSITION: put(P, { min: b.lo.map(Math.fround), max: b.hi.map(Math.fround) }), NORMAL: put(N) }, indices: put(I, { type: 'SCALAR', componentType: 5125 }), material: mats.indexOf(m) }; }) }); }
  g.buffers = [{ byteLength: at }]; let j = Buffer.from(JSON.stringify(g)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const h = Buffer.alloc(20), k = Buffer.alloc(8); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + at, 8); h.writeUInt32LE(j.length, 12); h.write('JSON', 16); k.writeUInt32LE(at, 0); k.write('BIN\0', 4);
  fs.mkdirSync('assets/cars', { recursive: true }); fs.writeFileSync(file, Buffer.concat([h, j, k, ...bufs])); console.log(file, T.length, 'triangles', (28 + j.length + at) / 1024 | 0, 'KB');
}

// Parts to choose from. Everything in a car's own file is already in its place; the game only shows and hides it: spoiler, exhaust (its own), spoiler_duck, spoiler_street, spoiler_gt, exhaust_single, exhaust_twin
const LIST = process.argv[2] === 'list', want = k => !process.argv[2] || process.argv[2] === k, copy = T => T.map(t => ({ ...t, p: t.p.map(v => [...v]), n: t.n.map(v => [...v]) })), turn = T => move(T, p => [-p[0], p[1], -p[2]]);
const wings = {}, WING = { street: ['Cube.002|Cube.011', 'paint', 'trim'], gt: ['Cube.004|Cube.013', 'trim', 'paint'] }; let pipe = []; // "Ultimate Car Spoiler Pack" by DevPoly3D and "Exhaust TG001" by Terllok, CC BY 4.0
if (!LIST) {
  const all = read('incoming/parts/spoilers.glb'); for (const [k, [names, top, side]] of Object.entries(WING)) { const T = wings[k] = all.filter(t => new RegExp('/(' + names + ')(/|$)').test(t.part)); const b = box(T), s = 1 / (b.hi[0] - b.lo[0]); move(T, p => [(p[0] - b.mid[0]) * s, (p[1] - b.lo[1]) * s, (p[2] - b.mid[2]) * s], v => v); for (const t of T) { t.mat = t.mat === 'Material1' ? top : side; t.to = 'spoiler_' + k; } }
  pipe = read('incoming/parts/exhaust.glb'); const b = box(pipe), end = z => box([{ p: pipe.flatMap(t => t.p).filter(p => Math.abs(p[2] - z) < 0.03) }]), thin = z => { const e = end(z); return e.hi[0] - e.lo[0]; }; if (thin(b.hi[2]) < thin(b.lo[2])) turn(pipe); /* the narrow end is the tip and looks back */ const c = box(pipe); move(pipe, p => [p[0] - c.mid[0], p[1] - c.mid[1], p[2] - c.lo[2]], v => v); for (const t of pipe) t.mat = box([t]).mid[2] < 0.05 ? 'burnt' : 'titan';
}
const FIT = { // wing: [width, z of the boot's back edge]. pipes: where the tips of the new exhausts end, [x, y, z, size]
  ae86: { wing: [1.44, -1.97], single: [[0.34, 0.27, -2.17, 1.1]], twin: [[0.27, 0.27, -2.17, 0.85], [0.42, 0.27, -2.17, 0.85]] },
  r34: { wing: [1.6, -2.18], single: [[0.42, 0.27, -2.43, 1.35]], twin: [[0.34, 0.27, -2.42, 1], [0.51, 0.27, -2.42, 1]] },
  s14: { wing: [1.5, -2.14], single: [[0.5, 0.23, -2.33, 1.25]], twin: [[0.5, 0.23, -2.32, 1], [-0.5, 0.23, -2.32, 1]] },
  rx7: { wing: [1.36, -2.06], single: [[-0.43, 0.24, -2.2, 1.25]], twin: [[-0.36, 0.24, -2.19, 0.95], [-0.52, 0.24, -2.19, 0.95]] },
  brz: { wing: [1.4, -1.96], single: [[0.46, 0.25, -2.25, 1.25]], twin: [[0.46, 0.25, -2.24, 1], [-0.46, 0.25, -2.24, 1]] },
};
const roof = (T, x, z) => { let y = -9; for (const { p: [a, b, c] } of T) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, u * a[1] + v * b[1] + (1 - u - v) * c[1]); } return y; }; // height of the body at a place
function ducktail(body, w, n = 16) { // a lip that grows out of the boot and follows its back edge
  const S = Array.from({ length: n + 1 }, (_, i) => { const x = (i / n - 0.5) * w + 0.001; let z = -1.6; while (z > -2.4 && roof(body, x, z) - roof(body, x, z - 0.03) < 0.022) z -= 0.01; return [x, z]; }), even = S.map(([x], i) => { const near = S.slice(Math.max(0, i - 1), i + 2).map(q => q[1]).sort((a, b) => a - b); return [x, near[near.length >> 1]]; }); // one odd place in the body does not bend it
  const cut = even.map(([x, z], i) => { const h = 0.085 * Math.min(1, 0.3 + 2.6 * Math.min(i, n - i) / n), y = roof(body, x, z + 0.01); return [[x, roof(body, x, z + 0.17) - 0.004, z + 0.17], [x, roof(body, x, z + 0.08) + h * 0.3, z + 0.08], [x, y + h, z - 0.035], [x, y + h - 0.022, z - 0.04], [x, y - 0.03, z + 0.02]]; }), out = [];
  const face = (...p) => { for (const c of [[0, 1, 2], [0, 2, 3]].slice(0, p.length - 2)) { const q = c.map(i => p[i]), k = cross(sub(q[1], q[0]), sub(q[2], q[0])); if (Math.hypot(...k) > 1e-9) out.push({ to: 'spoiler_duck', mat: 'paint', p: q, n: [unit(k), unit(k), unit(k)] }); } };
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) face(cut[i][k], cut[i + 1][k], cut[i + 1][k + 1], cut[i][k + 1]); for (const [c, turned] of [[cut[0], false], [cut[n], true]]) for (let k = 1; k < 4; k++) face(...(turned ? [c[0], c[k + 1], c[k]] : [c[0], c[k], c[k + 1]]));
  const m = out.reduce((a, t) => a + (t.p[0][1] + t.p[1][1] + t.p[2][1] > 0 && t.p.every(p => p[2] > even[n >> 1][1] + 0.05) ? t.n[0][1] : 0), 0); if (m < 0) for (const t of out) { t.p.reverse(); t.n = t.n.map(v => v.map(a => -a)); } return out; // the top looks up
}
function dress(kind, T) { // its own spoiler and exhaust become parts, then the new ones are put on
  const extras = {}, { wing: [w, back], ...pipes } = FIT[kind];
  for (const q of pieces(T.filter(t => t.to === 'body'))) { const { lo, hi, mid } = box(q), to = hi[2] < -1.6 && hi[1] > 0.95 ? 'spoiler' : hi[1] < 0.41 && lo[1] > 0.16 && hi[2] < 0.1 && lo[2] < -1.9 && Math.abs(mid[0]) > 0.2 && Math.abs(mid[0]) < 0.75 && hi[0] - lo[0] < 0.3 ? 'exhaust' : ''; if (to) for (const t of q) t.to = to; }
  const body = T.filter(t => t.to === 'body');
  for (const [k, W] of Object.entries(wings)) { const N = copy(W); move(N, p => [p[0] * w, p[1] * w, p[2] * w], v => v); const z = back - (k === 'gt' ? 0.14 : 0.09) - box(N).lo[2]; move(N, p => [p[0], p[1], p[2] + z], v => v);
    const feet = N.flatMap(t => t.p).filter(p => p[1] < 0.02), gaps = feet.map(p => roof(body, p[0], p[2]) - p[1]).filter(v => v > 0.3), y = Math.min(...gaps) - 0.004; if (!gaps.length) throw Error(kind + ': no body under the wing'); move(N, p => [p[0], p[1] + y, p[2]], v => v); T.push(...N); }
  T.push(...ducktail(body, w)); for (const [k, list] of Object.entries(pipes)) { const to = 'exhaust_' + k; for (const [x, y, z, s] of list) { const N = copy(pipe); move(N, p => [p[0] * s + x, p[1] * s + y, p[2] * s + z], v => v); for (const t of N) t.to = to; T.push(...N); } extras[to] = { pipes: list.map(p => p.slice(0, 3)) }; }
  console.log(kind, 'parts:', [...new Set(T.map(t => t.to))].filter(n => /^(spoiler|exhaust)/.test(n)).join(', ')); return extras;
}
if (want('wheels')) { // Wheels that fit every car, all in one file: outside to +X, tyre radius 1, width 1. No maker's names or logos. CC BY 4.0, makers in README.md
  const ring = (mat, pts, n = 28) => { const T = []; for (let i = 0; i < n; i++) for (let k = 0; k + 1 < pts.length; k++) { const at = (j, m) => { const a = (j % n) / n * 2 * Math.PI, [x, r] = pts[m]; return [x, r * Math.cos(a), r * Math.sin(a)]; }, [dx, dr] = [pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]], l = Math.hypot(dx, dr), nor = j => { const a = (j % n) / n * 2 * Math.PI; return [-dr / l, dx / l * Math.cos(a), dx / l * Math.sin(a)]; }, q = [[i, k], [i, k + 1], [i + 1, k + 1], [i + 1, k]]; for (const f of [[0, 1, 2], [0, 2, 3]]) { const c = f.map(e => q[e]); T.push({ mat, p: c.map(e => at(...e)), n: c.map(e => nor(e[0])) }); } } return T.filter(t => Math.hypot(...cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0]))) > 1e-7); }; // turned on a lathe, from the inner side to the outer side
  const tyre = r => ring('tyre', [[-0.4, r], [-0.49, r + 0.06], [-0.5, 0.9], [-0.42, 0.985], [-0.3, 1], [0.3, 1], [0.42, 0.985], [0.5, 0.9], [0.49, r + 0.06], [0.4, r]]), far = t => { const m = box([t]).mid; return Math.hypot(m[1], m[2]); }, out = [], more = {};
  const add = (name, T, face, own, mat) => { // face: turns the outside to +X. own: radius of the rim where it needs a tyre, 0 if it has one
    move(T, face); let b = box(T); const r = (b.hi[1] - b.lo[1]) / 2 / (own || 1), w = b.hi[0] - b.lo[0]; move(T, p => [(p[0] - b.mid[0]) / w * (own ? 0.84 : 1), (p[1] - b.mid[1]) / r, (p[2] - b.mid[2]) / r], v => v);
    for (const t of T) t.mat = mat(t, far(t), box([t]).mid[0]); T = T.filter(t => t.mat && (t.mat === 'tyre' || t.n[0][0] + t.n[1][0] + t.n[2][0] > -1)); /* backs of the spokes are never seen */ const spokes = T.filter(t => t.mat !== 'tyre' && far(t) < 0.45), x = box(spokes).lo[0] - 0.03;
    T.push(...(own ? tyre(own - 0.015) : []), ...ring('disc', [[x, 0.52], [x, 0.12]]), ...ring('trim', [[x - 0.12, 0.86], [x - 0.12, 0.1]])); more[name] = { disc: x }; for (const t of T) { const n = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])), m = [0, 1, 2].map(k => t.n[0][k] + t.n[1][k] + t.n[2][k]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) { t.p.reverse(); t.n.reverse(); } t.to = name; } console.log('  ', name, T.length, 'triangles'); out.push(...T); };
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
