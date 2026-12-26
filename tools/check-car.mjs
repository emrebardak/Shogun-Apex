// What is inside a car file, and does it follow docs/CAR-MODEL-GUIDE.md?   node tools/check-car.mjs file.glb
import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); if (b.readUInt32LE(0) !== 0x46546c67) throw Error('not a .glb file');
const n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), A = g.accessors, M = g.materials || [];
const tris = m => g.meshes[m].primitives.reduce((s, p) => s + (p.indices === undefined ? A[p.attributes.POSITION].count : A[p.indices].count) / 3, 0);
console.log('made by', g.asset.generator, '| triangles', g.nodes.reduce((s, x) => s + (x.mesh === undefined ? 0 : tris(x.mesh)), 0), '| textures', g.images?.length || 0, '| extensions', g.extensionsUsed || 'none', '| animations', g.animations?.length || 0);
console.log('materials', M.map((m, i) => `${i} ${m.name} ${JSON.stringify(m.pbrMetallicRoughness?.baseColorFactor?.map(v => +v.toFixed(2)) || 'texture')}`).join('\n          '));
const show = (i, d) => { const x = g.nodes[i]; let t = ''; if (x.mesh !== undefined) { const P = g.meshes[x.mesh].primitives, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const p of P) { const a = A[p.attributes.POSITION]; a.min.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], a.max[k]); }); } t = `${tris(x.mesh)} tris, box ${lo.map((v, k) => v.toFixed(2) + '..' + hi[k].toFixed(2)).join(' ')} mat ${P.map(p => p.material).join(',')}`; }
  console.log(' '.repeat(d * 2) + (x.name || i), x.translation ? 'at ' + x.translation.map(v => v.toFixed(2)) : '', x.scale ? 'scale ' + x.scale.map(v => v.toFixed(2)) : '', x.rotation ? 'turned' : '', x.matrix ? 'matrix' : '', t); (x.children || []).forEach(c => show(c, d + 1)); };
g.scenes[g.scene || 0].nodes.forEach(i => show(i, 0));
const names = g.nodes.map(x => x.name), need = ['wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'].filter(x => !names.includes(x)), mat = ['paint', 'glass', 'light_head', 'light_tail', 'trim', 'rim', 'tyre'].filter(x => !M.some(m => m.name === x));
console.log(need.length + mat.length ? `MISSING parts: ${need} materials: ${mat}` : 'Names follow the guide.');
