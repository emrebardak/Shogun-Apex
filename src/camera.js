// One chase camera. It follows the way the car goes more than where its nose points, so a slide shows the side of the car.
import * as THREE from '../lib/three.module.min.js';
import { speed } from './rules/car.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), { min, max, sin, cos, exp, atan2, abs, hypot } = Math;
export const CAM = { back: 5.9, up: 2.0, follow: 0.65, look: 0.32, shake: true };
export function makeCamera(camera, road, dom) {
  let yaw = null, fov = 56, jolt = 0, roll = 0, round = { on: false, yaw: 0, tilt: 0.22, far: 6.5 }, drag = null, high = null; const p = new THREE.Vector3(), aim = new THREE.Vector3();
  dom.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; dom.setPointerCapture(e.pointerId); });
  dom.addEventListener('pointermove', e => { if (!drag) return; round.yaw -= (e.clientX - drag[0]) * 0.006; round.tilt = max(0.03, min(1.2, round.tilt + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; round.on = true; });
  for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { drag = null; });
  dom.addEventListener('wheel', e => { round.far = max(3, min(15, round.far * exp(e.deltaY * 0.001))); round.on = true; }, { passive: true });
  return { reset() { yaw = null; high = null; round.on = false; },
    update(c, at, dt) { // at: where the car is drawn
      const v = speed(c), k = r => 1 - exp(-r * dt);
      if (v > 1.5) round.on = false; if (round.on) { const a = round.yaw + c.a + Math.PI, far = round.far, ct = cos(round.tilt); p.set(at.x + sin(a) * far * ct, at.y + 0.7 + sin(round.tilt) * far, at.z + cos(a) * far * ct); aim.set(at.x, at.y + 0.65, at.z); camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(aim); if (abs(camera.fov - 45) > 0.1) { camera.fov += (45 - camera.fov) * k(8); camera.updateProjectionMatrix(); } fov = camera.fov; yaw = c.a; return; }
      const slide = v > 3 && c.vx > 0 ? atan2(c.vy, c.vx) : 0, want = c.a + slide * CAM.follow * min(1, (v - 3) / 4); if (yaw === null) { yaw = want; round.yaw = 0; } yaw += wrap(want - yaw) * k(5.5);
      let x = at.x - sin(yaw) * CAM.back, z = at.z - cos(yaw) * CAM.back; const q = road.find(x, z, c.s), h = road.hold(q.s, q.d, 0.35); if (h) { const w = road.point(h.s, h.d); x = w[0]; z = w[2]; } // never inside a wall
      const y = max(at.y, road.height(q.s, max(-6, min(6, q.d)))) + CAM.up; high = high === null ? y : high + (y - high) * k(10); p.set(x, high, z);
      const ahead = road.point(min(road.length - 2, c.s + max(8, v * 0.55)), 0), f = min(1, v / 12) * CAM.look, dx = ahead[0] - at.x, dz = ahead[2] - at.z, l = hypot(dx, dz) || 1, on = c.s > 72 ? f : 0;
      aim.set(at.x + sin(yaw) * 5 * (1 - on) + dx / l * 6 * on, at.y + 0.95 + (ahead[1] - at.y) * on * 0.35, at.z + cos(yaw) * 5 * (1 - on) + dz / l * 6 * on);
      jolt = max(jolt * exp(-dt * 6), c.hit > 0.9 * jolt ? c.hit : 0); roll += ((CAM.shake ? max(-0.045, min(0.045, slide * 0.07)) : 0) - roll) * k(4);
      camera.position.copy(p); if (CAM.shake) { camera.position.x += (Math.random() - 0.5) * jolt * 0.22; camera.position.y += (Math.random() - 0.5) * jolt * 0.22; } camera.up.set(0, 1, 0); camera.lookAt(aim); camera.rotateZ(roll);
      fov += (56 + 8 * min(1, v / 45) - fov) * k(4); camera.fov = fov; camera.updateProjectionMatrix();
    } };
}
