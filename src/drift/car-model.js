// The cars you see: loads the files, turns the wheels, leans the body, lights the brakes.
import * as THREE from '../../lib/three.module.min.js'; import { GLTFLoader } from '../../lib/addons/loaders/GLTFLoader.js'; import { CAR } from './cars.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(), fw = V(), si = V(), M = new THREE.Matrix4(), X = V(1, 0, 0), Y = V(0, 1, 0), q = new THREE.Quaternion();
// Parts to choose. The first ones are in the car's own file or in wheels.glb. All others are small files in cars/parts, loaded when they are chosen; spots.json there says where they sit on each car. The first one a car has is the one it comes with. Only looks: the driving stays the same
export const PARTS = { wheels: ['stock', 'mesh', 'cross', 'six', 'ten', 'star', 'dish', 'honey', 'tarmac', 'regal', 'blade', 'lotus', 'forged', 'lace', 'aero', 'fan', 'rally', 'eight', 'shuriken', 'five', 'wire', 'steel', 'split', 'paddle', 'slim', 'twist', 'nine', 'retro', 'deep', 'four', 'slots', 'ruby', 'tri', 'plate', 'duo', 'cap'],
  spoiler: ['stock', 'none', 'duck', 'street', 'gt', 'lip', 'bridge', 'swan', 'evo', 'evo2', 'evo3', 'evo4', 'wave', 'curve', 'hoops', 'drift', 'big', 'box'], exhaust: ['stock', 'single', 'twin', 'cannon', 'down', 'oval', 'round', 'square', 'sport', 'wide', 'pair'], roof: ['none', 'lights', 'rack'], front: ['none', 'cooler'], hook: ['none', 'hook'], brakes: ['stock', 'brake'] };
const load = async name => (await new GLTFLoader().loadAsync(`./assets/cars/${name}.glb`)).scene, size = o => new THREE.Box3().setFromObject(o); let rims, spots; const files = {}, part = name => files[name] ??= load('parts/' + name).catch(e => { delete files[name]; throw e; });
export async function spareWheel(name, change) { const o = (await (rims ??= load('wheels'))).getObjectByName(name).clone(); o.traverse(q => { if (q.isMesh) q.material = change(q.material); }); return o; } // a wheel to put somewhere. change: gets each material, gives the one to use
// Puts a car on the road: its place, its direction, and the slope and tilt under it
export function pose(root, c, road) {
  const sa = Math.sin(c.a), ca = Math.cos(c.a), ahead = c.left || 0; root.position.set(c.x + (c.vx * sa + c.vy * ca) * ahead, c.y, c.z + (c.vx * ca - c.vy * sa) * ahead); // drawn where it is now, between two steps
  const t = road.dir(c.s), g = road.slope(c.s), b = Math.abs(c.d) < 12 ? road.val(road.tilt, c.s) : 0; up.set(-(t[0] * g - t[1] * b), 1, -(t[1] * g + t[0] * b)).normalize(); fw.set(sa, 0, ca); fw.addScaledVector(up, -fw.dot(up)).normalize(); si.crossVectors(up, fw); root.quaternion.setFromRotationMatrix(M.makeBasis(si, up, fw));
}
export async function loadCar(kind, change = m => m) {
  const [file, all, spot] = await Promise.all([load(kind), rims ??= load('wheels'), spots ??= fetch('./assets/cars/parts/spots.json').then(r => r.json())]), root = new THREE.Group(), body = new THREE.Group(), mats = {}, wheels = [], hubs = []; root.add(body);
  const dress = o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material = mats[o.material.name] ??= change(o.material.clone(), o.material.name); } }; file.traverse(dress);
  for (const o of [...file.children]) { if (/^wheel_/.test(o.name)) { wheels.push(o); root.add(o); } else if (/^caliper_/.test(o.name)) { hubs.push(o); root.add(o); } else body.add(o); }
  const extra = {}; for (const o of body.children) { const m = o.name.match(/^(spoiler|exhaust)(?:_(\w+))?$/); if (m) (extra[m[1]] ??= {})[m[2] || 'stock'] = o; }
  const parts = { ...PARTS, spoiler: PARTS.spoiler.filter(n => n !== 'stock' || extra.spoiler.stock) }, on = {}, added = {}; // added: what was put on the body from a file of its own
  const own = wheels.map(w => ({ w, mine: [...w.children], wide: size(w).getSize(V()), side: w.name[7] === 'L' ? 1 : -1, hub: hubs.find(h => h.name.slice(-2) === w.name.slice(-2)) })); for (const o of own) if (o.hub) { o.home = o.hub.position.x; const b = size(o.hub); o.face = (o.side > 0 ? b.max.x : -b.min.x) - o.side * o.home; }
  const wear = (name, from = all) => { for (const { w, mine, wide, side, hub, home, face } of own) {
    w.remove(...w.children.filter(c => !mine.includes(c))); for (const c of mine) c.visible = name === 'stock'; if (hub) hub.position.x = home; if (name === 'stock') continue;
    const n = from.getObjectByName(name).clone(); n.traverse(dress); n.traverse(o => { o.castShadow = mine[0].castShadow; }); n.scale.set(wide.x, wide.y / 2, wide.y / 2); if (side < 0) n.rotation.y = Math.PI; w.add(n); // the outside looks out on both sides
    if (hub) hub.position.x = w.position.x + side * (n.userData.disc * wide.x + 0.008 - face); } }; // the brake sits behind the spokes
  const bolt = (slot, name, from) => { added[slot]?.removeFromParent(); added[slot] = null; if (!from) return; const [x, y, z, k = 1] = slot === 'exhaust' ? spot[kind].exhaust : spot[kind][slot][name], n = added[slot] = from.getObjectByName(name).clone(); n.traverse(dress); n.traverse(o => { o.castShadow = body.children[0].castShadow; }); n.position.set(x, y, z); n.scale.setScalar(k); body.add(n); };
  let big = null; const brakes = () => { for (const o of own) if (o.hub) { if (o.big) { o.big.removeFromParent(); hubs.splice(hubs.indexOf(o.big), 1); o.big = null; } o.hub.visible = !big; if (!big) continue; const g = o.big = new THREE.Group(), n = big.getObjectByName('brake').clone(); n.traverse(dress); n.traverse(q => { q.castShadow = false; }); // where the old one was, also behind other spokes
    g.name = o.hub.name; if (o.side < 0) n.rotation.y = Math.PI; g.scale.setScalar(o.wide.y / 3.5); g.position.set(o.hub.position.x + o.side * (o.face + 0.004), o.w.position.y, o.w.position.z); g.add(n); hubs.push(g); root.add(g); } };
  const set = (slot, name, from) => { if (slot === 'wheels') { wear(name, from); brakes(); } else if (slot === 'brakes') { big = from; brakes(); } else { for (const n in extra[slot]) extra[slot][n].visible = n === name; bolt(slot, name, from); } if (slot === 'exhaust') { const [x, y, z] = spot[kind].exhaust; pipes = from ? added.exhaust.userData.tips.map(t => [x + t, y, z]) : extra.exhaust[name].userData.pipes || CAR[kind].pipes; } };
  const here = (slot, name) => name === 'none' || name === 'stock' || !!extra[slot]?.[name] || slot === 'wheels' && !!all.getObjectByName(name); // no file of its own
  let front = 0, rear = 0, lean = 0, dip = 0, pipes = CAR[kind].pipes;
  const car = { kind, root, mats, wheels, parts, on, get pipes() { return pipes; }, // pipes: where the flames come out
    ready: Promise.resolve(), // done when every chosen part is on the car
    fit(slot, name) { if (!parts[slot].includes(name)) name = parts[slot][0]; on[slot] = name; if (here(slot, name)) set(slot, name); else { const got = part(name).then(f => { if (on[slot] === name) set(slot, name, f); }).catch(e => console.error('No part:', name, e)); car.ready = Promise.all([car.ready, got]); } return name; }, // the old part stays until the new one has arrived
    paint(i) { const [a, b] = CAR[kind].paint[i]; mats.paint.color.set(a); if (b && mats.paint_2) mats.paint_2.color.set(b); },
    update(c, road, dt) {
      pose(root, c, road);
      const k = 1 - Math.exp(-dt * 8), side = c.vx * c.r; lean += (Math.max(-0.07, Math.min(0.07, side * 0.0055)) - lean) * k; dip += (Math.max(-0.035, Math.min(0.04, (c.brake * Math.min(1, Math.abs(c.vx)) * 8 - c.push) * 0.004)) - dip) * k; body.rotation.set(dip, 0, lean); body.position.y = -Math.abs(lean) * 0.3;
      front = (front + c.vx / c.spec.tyre * dt) % 6.2832; rear = (rear + c.w * dt) % 6.2832;
      for (const w of wheels) { const f = w.name[6] === 'F'; w.quaternion.setFromAxisAngle(X, f ? front : rear); if (f) w.quaternion.premultiply(q.setFromAxisAngle(Y, c.wheel)); } for (const h of hubs) if (h.name[8] === 'F') h.quaternion.setFromAxisAngle(Y, c.wheel);
      const l = mats.light_tail, on = c.brake > 0.1; if (l) { l.emissive.set('#ff2010'); l.emissiveIntensity = on ? 1.6 : 0.25; } if (mats.light_head) { mats.light_head.emissive.set('#ffe9b0'); mats.light_head.emissiveIntensity = 0.7; } if (mats.light_reverse) { mats.light_reverse.emissive.set('#ffffff'); mats.light_reverse.emissiveIntensity = c.gear < 0 ? 1 : 0; }
    } };
  for (const slot in parts) car.fit(slot); return car;
}
