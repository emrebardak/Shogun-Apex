// The other views while driving. The camera behind the car (src/drift/camera.js) always runs first, so going back to it is smooth. These then move the camera somewhere else.
import * as THREE from '../../lib/three.module.min.js';
const UP = new THREE.Vector3(0, 1, 0), { abs, min, max, sin, cos, atan, sign, hypot, PI } = Math;

export function makeViews(camera, road, height) {
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(); let post = null;
  const ride = (low, near, down) => (c, at, root) => { const [up, on] = low > 1 ? c.spec.hood || [0, 0] : [c.spec.high || 0, 0], y = low + up, z = near + on, a = -0.4 * sin(c.b); // fixed to the car. In a drift it looks a little towards the corner, or you would only see the rail
    camera.up.setFromMatrixColumn(root.matrixWorld, 1); camera.position.set(0, y, z).applyMatrix4(root.matrixWorld); camera.lookAt(aim.set(sin(a) * 10, y - down * 10, z + cos(a) * 10).applyMatrix4(root.matrixWorld)); camera.fov += 8; };
  const around = (far, up, ahead) => (c, at) => { eye.subVectors(camera.position, at).setY(0).normalize(); camera.position.copy(at).addScaledVector(eye, far); camera.position.y += up; camera.lookAt(aim.copy(at).addScaledVector(eye, -ahead).setY(at.y + 0.8)); };
  // A row of cameras beside the road, like on television: each one follows the car with its zoom until it has gone by
  const stand = s => { const p = road.point(s, -(sign(road.bendAt(s)) || 1) * (road.halfAt(s) + 0.2)); return { s, x: p[0], y: max(p[1], height(p[0], p[2])) + 2.4, z: p[2] }; }; // on the outside of a bend: from there both ways are open
  function open(q, s) { // is the road between them seen along the road? Across the inside of a hairpin stand trees
    const p = road.point(s); for (const k of [0.3, 0.5, 0.7]) { const x = p[0] + (q.x - p[0]) * k, z = p[2] + (q.z - p[2]) * k; let near = 1e9; for (let i = 0; i <= 12; i++) { const r = road.point(s + (q.s - s) * i / 12); near = min(near, hypot(r[0] - x, r[2] - z)); } if (near > road.halfAt(s) + 2.5) return false; } return true; }
  const next = (s, way) => { let q; for (let far = 42; far > 12; far -= 6) { q = stand(road.loop ? s + way * far : max(5, min(road.length - 5, s + way * far))); if (open(q, s)) break; } return q; };
  function beside(c, at) {
    const t = road.dir(c.s), way = sin(c.h) * t[0] + cos(c.h) * t[1] < 0 ? -1 : 1, gone = post ? (c.s - post.s) * way : 99; if (!post || Math.abs(c.whirl || 0) < 0.1) if (gone > 22 || gone < -80 || gone > 6 && !open(post, c.s)) post = next(c.s, way);
    camera.position.set(post.x, post.y, post.z); camera.lookAt(aim.copy(at).setY(at.y + 0.7)); camera.fov = max(20, min(60, atan(5 / hypot(at.x - post.x, at.z - post.z)) * 360 / PI));
  }
  // The same in the city, where there is no one road: the next camera stands on the street the car drives to, where it can see it
  function corner(c, at) {
    const city = road.city, way = c.v < 0 ? -1 : 1, tx = sin(c.h) * way, tz = cos(c.h) * way, shut = (x, z) => [0.3, 0.5, 0.7].some(k => { const a = c.x + (x - c.x) * k, b = c.z + (z - c.z) * k, q = city.hold(a, b, 0.2, c.y); return q && hypot(q[0] - a, q[1] - b) > 1.5; }), gone = post ? (c.x - post.x) * tx + (c.z - post.z) * tz : 99;
    if ((!post || abs(c.whirl || 0) < 0.1) && (gone > 22 || gone < -80 || shut(post.x, post.z))) for (let far = 42; far > 8; far -= 6) { let x = c.x + tx * far - tz * 5, z = c.z + tz * far + tx * 5; const q = city.hold(x, z, 0.6, c.y); if (q) [x, z] = q; post = { x, z, y: city.height(x, z, c.y) + 2.4 }; if (!shut(x, z)) break; }
    camera.position.set(post.x, post.y, post.z); camera.lookAt(aim.copy(at).setY(at.y + 0.7)); camera.fov = max(20, min(60, atan(5 / hypot(at.x - post.x, at.z - post.z)) * 360 / PI));
  }
  const SEE = { behind: null, hood: ride(1.35, 0.45, 0.09), bumper: ride(0.62, 2.2, 0.03), high: around(12, 6.5, 5), road: road.city ? corner : beside }, back = around(-7.5, 1.7, 0);
  const photo = (c, at) => { const a = c.a - (c.b < 0 ? -1 : 1) * max(0.45, abs(c.b) * 0.6); camera.position.set(at.x + sin(a) * 6.2, at.y + 1.15, at.z + cos(a) * 6.2); camera.lookAt(aim.set(at.x, at.y + 0.75, at.z)); camera.fov = 50; }; // for the share picture: before the car, between its nose and the way it goes, so the smoke is behind it
  // Looks to the side by an angle, left is positive: around the car, or from the driver's place. The cameras beside the road stay as they are
  function turn(name, at, angle) { if (name === 'road' || abs(angle) < 0.002) return; if (name === 'hood' || name === 'bumper') { camera.rotateY(angle); return; } const near = 1 - 0.25 * abs(sin(angle)); /* closer at the side, so it stays on the road */ eye.subVectors(camera.position, at).applyAxisAngle(UP, angle); eye.x *= near; eye.z *= near; camera.position.copy(at).add(eye); camera.rotateOnWorldAxis(UP, angle); }
  return { names: Object.keys(SEE), next, open, turn, reset() { post = null; },
    see(name, c, at, root, rear) { const f = rear ? back : name === 'photo' ? photo : SEE[name]; if (!f) return true; f(c, at, root); camera.updateProjectionMatrix(); return rear || name === 'high' || name === 'photo'; } }; // true: it stands behind or before the car and has to be kept out of the hill
}
