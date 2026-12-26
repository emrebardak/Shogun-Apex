// Turns a car file from somewhere into a car of the game: names, size, direction and wheel centres as in docs/CAR-MODEL-GUIDE.md.
//   node tools/bake-car.mjs [list]     list: only show the colours of the AE86 file and where they are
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
    for (let j = 0; j < I.length; j += 3) { const t = [I[j], I[j + 1], I[j + 2]]; let colour; if (pic) { const uv = [0, 1].map(c => t.reduce((s, k) => s + UV[k][c], 0) / 3), S = pic.size, px = (Math.min(S - 1, Math.max(0, uv[1] * S | 0)) * S + Math.min(S - 1, Math.max(0, uv[0] * S | 0))) * 3; colour = [...pic.subarray(px, px + 3)]; }
      out.push({ part: p.join('/'), mat: g.materials[q.material].name, colour, p: t.map(k => P[k]), n: t.map(k => N[k]) }); } }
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
const slab = (part, mat, [x0, x1], [y0, y1], [z0, z1], tip = 0) => { // a box; tip: how much lower the back is
  const c = (i, j, k) => [i ? x1 : x0, (j ? y1 : y0) - (k ? 0 : j * tip), k ? z1 : z0], q = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]];
  return q.flatMap(f => { const v = f.map(a => c(...a)), n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0]))); return [[0, 1, 2], [0, 2, 3]].map(i => ({ to: part, mat, p: i.map(k => v[k]), n: [n, n, n] })); });
};
const COLOUR = { paint: [0.86, 0.88, 0.87], paint_2: [0.03, 0.035, 0.045], glass: [0.03, 0.045, 0.075], glass_2: [0.1, 0.17, 0.26], light_head: [1, 0.93, 0.75], light_tail: [0.6, 0.02, 0.02], light_turn: [0.9, 0.3, 0.03], light_reverse: [0.8, 0.8, 0.8], trim: [0.02, 0.022, 0.03], chrome: [0.45, 0.47, 0.5], rim: [0.5, 0.52, 0.55], tyre: [0.018, 0.019, 0.024], plate: [0.8, 0.8, 0.78], caliper: [0.6, 0.04, 0.03] };
function write(file, T) { // one node for each part, one primitive for each material
  const parts = [...new Set(T.map(t => t.to))], mats = [...new Set(T.map(t => t.mat))], bufs = [], g = { asset: { version: '2.0', generator: 'Touge bake-car' }, scene: 0, scenes: [{ nodes: parts.map((_, i) => i) }], nodes: [], meshes: [], accessors: [], bufferViews: [], materials: mats.map(m => ({ name: m, pbrMetallicRoughness: { baseColorFactor: [...(COLOUR[m] || [1, 0, 1]), 1], metallicFactor: 0, roughnessFactor: 0.6 } })) }; let at = 0;
  const put = (d, more) => { const b = Buffer.from(new Float32Array(d).buffer); bufs.push(b); g.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: b.length }); at += b.length; g.accessors.push({ bufferView: g.bufferViews.length - 1, componentType: 5126, type: 'VEC3', count: d.length / 3, ...more }); return g.accessors.length - 1; };
  for (const p of parts) { const t = T.filter(x => x.to === p), wheel = /^wheel_/.test(p), hub = /^caliper_/.test(p) && box(T.filter(x => x.to === p.replace('caliper', 'wheel'))).mid, o = wheel ? box(t).mid : hub || [0, 0, 0];
    g.nodes.push({ name: p, mesh: g.meshes.length, translation: o }); g.meshes.push({ name: p, primitives: mats.filter(m => t.some(x => x.mat === m)).map(m => { const q = t.filter(x => x.mat === m), P = q.flatMap(x => x.p.flatMap(v => sub(v, o))), b = box(q.map(x => ({ p: x.p.map(v => sub(v, o)) }))); return { attributes: { POSITION: put(P, { min: b.lo.map(Math.fround), max: b.hi.map(Math.fround) }), NORMAL: put(q.flatMap(x => x.n.flat())) }, material: mats.indexOf(m) }; }) }); }
  g.buffers = [{ byteLength: at }]; let j = Buffer.from(JSON.stringify(g)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const h = Buffer.alloc(20), k = Buffer.alloc(8); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + at, 8); h.writeUInt32LE(j.length, 12); h.write('JSON', 16); k.writeUInt32LE(at, 0); k.write('BIN\0', 4);
  fs.mkdirSync('assets/cars', { recursive: true }); fs.writeFileSync(file, Buffer.concat([h, j, k, ...bufs])); console.log(file, T.length, 'triangles', (28 + j.length + at) / 1024 | 0, 'KB');
}

{ // R34 type: "Nissan Skyline R34 GT-R [COLLAB]" by Mitya Petrov, CC BY 4.0
  const T = read('incoming/nissan_skyline_r34_gt-r_collab.glb'); move(T, p => [-p[2], p[1], p[0]]); const w = t => /\/Wheels\//.test(t.part); w.depth = 6; fit(T, w, 4.6);
  const M = { CarPaint: 'paint', Wins: 'glass', Black: 'trim', TLights: 'light_turn', RLights: 'light_tail', RLightsOff: 'light_tail', Gray: 'trim', FLights: 'light_head', Mirror: 'chrome', Plate: 'plate', Chrome: 'chrome', RevLights: 'light_reverse', Caliper: 'caliper', Tyre: 'tyre' };
  for (const t of T) { t.mat = t.to && t.mat === 'CarPaint' ? 'rim' : M[t.mat]; const c = t.part.match(/\/Ca([FR][LR])\//); t.to ??= c ? 'caliper_' + (box([t]).mid[2] > 0 ? 'F' : 'R') + (box([t]).mid[0] > 0 ? 'L' : 'R') : 'body'; }
  if (process.argv[2] !== 'list') write('assets/cars/r34.glb', T); else console.log([...new Set(T.map(t => t.part.split('/').slice(0, 6).join('/')))].join('\n'));
}
{ // AE86 type: "Toyota AE86" by IvOfficial, CC BY 3.0. Every face has one flat colour, so colour and place tell what it is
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
  write('assets/cars/ae86.glb', T);
}
