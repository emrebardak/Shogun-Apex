// Bloom of the rear lights: soft round glows on the lamps, only added on top of the picture. They follow the shape of the lamps, so round ones and a long bar shine differently. One draw call for a car.
import * as THREE from '../../lib/three.module.min.js'; import { HEAD, U } from './pixel.js';
const CELL = 0.15, SIZE = 0.6, PULL = 0.3; // m: one glow for each piece of lamp of this size; how wide it is; how far it comes out of the body
// Where the lamps are: the triangles of the rear lights, put together in small pieces. root: a car from loadCar that stands at 0
export function lamps(root) {
  const cells = new Map(), P = [0, 1, 2].map(() => new THREE.Vector3()), mid = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); root.updateMatrixWorld(true);
  root.traverse(o => { if (!o.isMesh || o.material.name !== 'light_tail') return; const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) { P.forEach((v, k) => v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld)); const area = a.subVectors(P[1], P[0]).cross(b.subVectors(P[2], P[0])).length() / 2; if (area < 1e-7) continue; mid.copy(P[0]).add(P[1]).add(P[2]).divideScalar(3);
      const key = `${Math.sign(mid.x) * Math.floor(Math.abs(mid.x) / CELL + 1)} ${Math.floor(mid.y / CELL)}`, c = cells.get(key) ?? { area: 0, at: new THREE.Vector3() }; c.area += area; c.at.addScaledVector(mid, area); cells.set(key, c); } });
  const all = [...cells.values()], sum = all.reduce((s, c) => s + c.area, 0); return all.map(c => ({ at: c.at.divideScalar(c.area).toArray(), share: c.area / sum })); // share: how much of the light comes from here
}
const shape = list => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(l => l.at), 3)); g.setAttribute('share', new THREE.Float32BufferAttribute(list.map(l => l.share), 1)); return g; };
// power: asked for each picture, 0.25 for lights that are on, 1.6 while braking (as in car-model.js)
export function makeTail(root, power) {
  const on = { value: 0 }, px = { value: 487 }, glow = new THREE.Points(shape(lamps(root)), new THREE.ShaderMaterial({ uniforms: { ...U, uOn: on, uPx: px }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, // never brighter than white, and the alpha below stays: it holds the direction of the surface
    vertexShader: `attribute float share; uniform float uPx, uOn; varying float vA; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.0); float L = length(v.xyz), back = dot(normalize(mat3(modelViewMatrix) * vec3(0.0, 0.0, 1.0)), v.xyz / L); /* the lamps shine backwards */ vA = share * smoothstep(-0.05, 0.45, back); v.xyz *= 1.0 - ${PULL} / max(1.0, L); gl_Position = vA < 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; gl_PointSize = clamp(${SIZE} * 2.0 * (0.62 + 0.38 * min(1.0, uOn)) * uPx / -v.z, 2.0, 400.0); }`,
    fragmentShader: `${HEAD} uniform float uOn; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float a = (1.0 - d) * (1.0 - d) * (1.0 - d) * vA * uOn * (2.0 + 1.2 * uNight); a = floor(a * 32.0 + bay()) / 32.0; if (a <= 0.0) discard; gl_FragColor = vec4(vec3(1.0, 0.1, 0.05) * min(a, 1.0), 1.0); }` }));
  glow.frustumCulled = false; glow.renderOrder = 5; glow.onBeforeRender = (r, s, camera) => { on.value = power(); px.value = r.domElement.height / 2 * camera.projectionMatrix.elements[5]; }; return glow;
}
