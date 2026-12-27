// The cars you see: loads the files, turns the wheels, leans the body, lights the brakes.
import * as THREE from '../../lib/three.module.min.js'; import { GLTFLoader } from '../../lib/addons/loaders/GLTFLoader.js';
export const PAINT = { ae86: [['#e4e8e6', '#1c1f27'], ['#b3202c', '#1c1f27'], ['#9aa4ad', '#2b3039'], ['#8fd6bd', '#1c1f27']], r34: [['#2350d8'], ['#e4e8e6'], ['#8f9aa5'], ['#f0702a']] };
const V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(), fw = V(), si = V(), M = new THREE.Matrix4(), X = V(1, 0, 0), Y = V(0, 1, 0), q = new THREE.Quaternion();
export async function loadCar(kind, change = m => m) {
  const file = (await new GLTFLoader().loadAsync(`./assets/cars/${kind}.glb`)).scene, root = new THREE.Group(), body = new THREE.Group(), mats = {}, wheels = [], hubs = []; root.add(body);
  file.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material = mats[o.material.name] ??= change(o.material.clone(), o.material.name); } });
  for (const o of [...file.children]) { if (/^wheel_/.test(o.name)) { wheels.push(o); root.add(o); } else if (/^caliper_/.test(o.name)) { hubs.push(o); root.add(o); } else body.add(o); }
  let front = 0, rear = 0, lean = 0, dip = 0;
  return { kind, root, mats, wheels,
    paint(i) { const [a, b] = PAINT[kind][i]; mats.paint.color.set(a); if (b && mats.paint_2) mats.paint_2.color.set(b); },
    update(c, road, dt) {
      const sa = Math.sin(c.a), ca = Math.cos(c.a), ahead = c.left || 0; root.position.set(c.x + (c.vx * sa + c.vy * ca) * ahead, c.y, c.z + (c.vx * ca - c.vy * sa) * ahead); // drawn where it is now, between two steps
      const t = road.dir(c.s), g = road.slope(c.s), b = Math.abs(c.d) < 12 ? road.val(road.tilt, c.s) : 0; up.set(-(t[0] * g - t[1] * b), 1, -(t[1] * g + t[0] * b)).normalize(); fw.set(sa, 0, ca); fw.addScaledVector(up, -fw.dot(up)).normalize(); si.crossVectors(up, fw); root.quaternion.setFromRotationMatrix(M.makeBasis(si, up, fw));
      const k = 1 - Math.exp(-dt * 8), side = c.vx * c.r; lean += (Math.max(-0.07, Math.min(0.07, side * 0.0055)) - lean) * k; dip += (Math.max(-0.035, Math.min(0.04, (c.brake * Math.min(1, Math.abs(c.vx)) * 8 - c.push) * 0.004)) - dip) * k; body.rotation.set(dip, 0, lean); body.position.y = -Math.abs(lean) * 0.3;
      front = (front + c.vx / c.spec.tyre * dt) % 6.2832; rear = (rear + c.w * dt) % 6.2832;
      for (const w of wheels) { const f = w.name[6] === 'F'; w.quaternion.setFromAxisAngle(X, f ? front : rear); if (f) w.quaternion.premultiply(q.setFromAxisAngle(Y, c.wheel)); } for (const h of hubs) if (h.name[8] === 'F') h.quaternion.setFromAxisAngle(Y, c.wheel);
      const l = mats.light_tail, on = c.brake > 0.1; if (l) { l.emissive.set('#ff2010'); l.emissiveIntensity = on ? 1.6 : 0.25; } if (mats.light_head) { mats.light_head.emissive.set('#ffe9b0'); mats.light_head.emissiveIntensity = 0.7; } if (mats.light_reverse) { mats.light_reverse.emissive.set('#ffffff'); mats.light_reverse.emissiveIntensity = c.gear < 0 ? 1 : 0; }
    } };
}
