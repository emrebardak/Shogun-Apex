// The racing line on the road. Green: go on. Yellow: lift off. Red: brake now, at the speed you have.
import * as THREE from '../../lib/three.module.min.js';
export function makeGuide(road, line) {
  const { n, step } = line, pos = [], info = [], idx = []; for (let i = 0; i < n; i++) { const s = Math.min(i * step, road.length - 0.01); for (const e of [0.34, -0.34]) { const p = road.point(s, line.d[i] + e); pos.push(p[0], p[1] + 0.035, p[2]); info.push(s, line.v[i], e * 2.94); } if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('info', new THREE.Float32BufferAttribute(info, 3)); g.setIndex(idx);
  const u = { uS: { value: 0 }, uV: { value: 0 }, uFar: { value: 130 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 info; varying vec3 vI; void main(){ vI = info; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uS, uV, uFar; varying vec3 vI; void main(){ float far = vI.x - uS; if (far < 3.0 || far > uFar) discard;
      float over = uV / max(vI.y, 1.0); vec3 c = over > 1.05 ? vec3(1.0, 0.16, 0.12) : over > 0.9 ? vec3(1.0, 0.78, 0.18) : vec3(0.32, 0.86, 0.45);
      float a = fract((vI.x + abs(vI.z) * 0.9) / 2.4); if (a > (over > 1.05 ? 0.82 : over > 0.9 ? 0.6 : 0.42)) discard; // arrows, closer together when it matters
      gl_FragColor = vec4(c, 0.92 * smoothstep(uFar, uFar * 0.6, far)); }` })); mesh.frustumCulled = false; mesh.renderOrder = 2;
  let from = -1; return { mesh, update(s, v) { u.uS.value = s; u.uV.value = v; const a = Math.max(0, Math.min(n - 2, s / step | 0)); if (a !== from) { from = a; g.setDrawRange(a * 6, Math.ceil(134 / step) * 6); } } };
}
