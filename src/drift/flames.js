// Short flames at the exhaust, one for every bang that is heard. Plain colours and hard edges, so any pixel look can go over them
import * as THREE from '../../lib/three.module.min.js';
const PIPES = { ae86: [[0.32, 0.32, -2.08]], r34: [[0.35, 0.3, -2.36], [0.475, 0.3, -2.36]] }, LIFE = 0.08, rnd = (a, b) => a + (b - a) * Math.random(); // where the pipes end in assets/cars, and s that a flame is seen
export function makeFlames(car) { // car: from loadCar
  const cone = new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0).rotateX(-Math.PI / 2), mats = ['#ff7a24', '#fff0b8'].map(color => new THREE.MeshBasicMaterial({ color, fog: false }));
  const all = PIPES[car.kind].map(at => { const g = new THREE.Group(); g.position.set(...at); g.visible = false; const [out, core] = mats.map(m => { const f = new THREE.Mesh(cone, m); g.add(f); return f; }); core.scale.set(0.55, 0.55, 0.6); core.position.z = -0.02; out.material.side = THREE.BackSide; car.root.add(g); return g; }); let left = 0; // the outer cone shows its inside, so the bright core is seen from behind
  return { fire(loud) { left = LIFE; for (const g of all) { const w = rnd(0.09, 0.15) * (0.6 + loud); g.visible = Math.random() < 0.8 || all.length < 2; g.scale.set(w, w * rnd(0.8, 1.2), rnd(0.25, 0.6) * (0.4 + loud)); g.rotation.set(rnd(-0.15, 0.15), rnd(-0.15, 0.15), rnd(0, 3)); } }, update(dt) { if (left > 0 && (left -= dt) <= 0) for (const g of all) g.visible = false; } };
}
