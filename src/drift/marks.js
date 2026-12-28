// Tyre marks: two ribbons on the road. The oldest pieces disappear first.
import * as THREE from '../../lib/three.module.min.js';
const MAX = 900;
export function makeMarks(road, material) {
  const pos = new Float32Array(MAX * 4 * 3), geo = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < MAX; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  const at = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', at); const nor = new Float32Array(pos.length); for (let i = 1; i < nor.length; i += 3) nor[i] = 1; geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material); mesh.frustumCulled = false; mesh.receiveShadow = true; let n = 0; const old = [null, null];
  return { mesh, clear() { pos.fill(0); at.needsUpdate = true; old.fill(null); },
    update(c) { const on = c.snow && Math.abs(c.v) > 0.5 || c.slip > 1.5 && Math.hypot(c.vx, c.vy) > 1.5 || c.slip > 5, sa = Math.sin(c.a), ca = Math.cos(c.a), b = c.spec.rear;
      for (const i of [0, 1]) { if (!on) { old[i] = null; continue; } const side = (i ? -1 : 1) * c.spec.half, x = c.x - sa * b + ca * side, z = c.z - ca * b - sa * side, o = old[i]; if (!o) { old[i] = { x, z }; continue; } const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz); if (l < 0.35) continue; if (l > 4) { old[i] = { x, z }; continue; }
        const nx = dz / l * 0.1, nz = -dx / l * 0.1, y = (px, pz) => { const q = road.find(px, pz, c.s); return road.height(q.s, q.d) + (road.bump?.(q.s, q.d, c.snow) || 0) + 0.022; }, s = o.e || [o.x + nx, y(o.x, o.z), o.z + nz, o.x - nx, y(o.x, o.z), o.z - nz], e = [x + nx, y(x + nx, z + nz), z + nz, x - nx, y(x - nx, z - nz), z - nz];
        pos.set(s, n * 12); pos.set(e, n * 12 + 6); at.addUpdateRange(n * 12, 12); at.needsUpdate = true; n = (n + 1) % MAX; old[i] = { x, z, e }; }
    } };
}
