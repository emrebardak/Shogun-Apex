// The models of the coast road, made by tools/bake-coast.mjs. Look at them in tools/coast-models.html
//   const kit = await loadCoastKit();   scene.add(kit.get('lighthouse'));   or for many of one kind: new THREE.InstancedMesh(kit.shapes.tetrapod, kit.material, n)
// Shape and material are those of the city houses, so windows and lamps shine at night. Which window is lit depends on the place of an instance: houses set as InstancedMesh differ, with get() every copy is the same
import * as THREE from '../../lib/three.module.min.js'; import { shape, houseMaterial } from './neon.js';
export async function loadCoastKit() {
  const get = (f, how) => fetch('./assets/coast/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r[how](); }), [index, data] = await Promise.all([get('kit.json', 'json'), get('kit.bin', 'arrayBuffer')]), all = data.byteLength / 19, P = new Int16Array(data, 0, all * 9), T = new Uint8Array(data, all * 18), shapes = {}, material = houseMaterial(2); /* 2: as in the old town, most windows have a light */
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const [name, { at, n, colors }] of Object.entries(index)) { const pos = Float32Array.from(P.subarray(at * 9, (at + n) * 9), v => v / 400), nor = new Float32Array(n * 9), col = new Float32Array(n * 9), kind = new Float32Array(n * 3), tones = colors.map(([h]) => new THREE.Color('#' + h).toArray());
    for (let t = 0; t < n; t++) { const i = T[at + t]; a.fromArray(pos, t * 9); b.fromArray(pos, t * 9 + 3).sub(a); c.fromArray(pos, t * 9 + 6).sub(a); b.cross(c).normalize(); for (let j = 0; j < 3; j++) { b.toArray(nor, t * 9 + j * 3); col.set(tones[i], t * 9 + j * 3); kind[t * 3 + j] = colors[i][1]; } }
    shapes[name] = shape(pos, nor, col, kind); }
  return { shapes, material, index, get(name) { const m = new THREE.Mesh(shapes[name], material); m.name = name; m.castShadow = m.receiveShadow = true; return m; } };
}
