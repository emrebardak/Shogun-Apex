// Start and loop. Only the map for now: you walk or glide along the road and look around.
import * as THREE from '../lib/three.module.min.js';
import { makeRoad } from './rules/road.js'; import { createPixelView, U } from './look/pixel.js'; import { makeWorld, FROM, TO } from './world/world.js'; import { t, LANG, keep, kept } from './ui/lang.js'; import { createSound } from './sound.js';
const $ = s => document.querySelector(s), cover = (a, b = '') => { $('#cover').hidden = !a; $('#cover').innerHTML = ''; if (a) { $('#cover').append(a); const s = document.createElement('small'); s.textContent = b; $('#cover').append(s); } };
document.documentElement.lang = LANG; cover(t('Loading') + '...');
const PLACES = [['Parking area', 30, 2, 1.7, 0.9, -0.03], ['Viewpoint', 2652, 1, 1.8, -1.2, -0.05], ['Cherry road', 4940, -2, 1.7, 0, 0.03], ['Waterfall', 5222, -2.5, 1.8, 0.95, 0.12], ['From above', 5400, -2, 30, 0, -0.35], ['Bus stop', 5672, 2, 1.7, -0.75, 0], ['Shrine', 5822, -2, 1.7, 0.8, 0.05], ['Red bridge', 7262, -1, 3, 0.1, -0.15], ['Old inns', 7690, -2, 1.7, 0.35, 0.05]], // name, metres along the road, to the left of its middle, height, turn, tilt
  { min, max, sin, cos, exp } = Math;
async function start() {
  const json = f => fetch('./data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }), [line, heights, land, baked] = await Promise.all([...['road.json', 'heights.json', 'land.json'].map(json), fetch('./data/world.bin').then(r => { if (!r.ok) throw Error('world.bin ' + r.status); return r.arrayBuffer(); })]), road = makeRoad(line, heights);
  const view = createPixelView($('#view')), { scene, camera } = view, sky = await new THREE.TextureLoader().loadAsync('./assets/sky/clouds.jpg'); sky.wrapS = THREE.RepeatWrapping; U.uClouds.value = sky; const sound = createSound(), world = await makeWorld(view, road, land, baked, sound.cry); sound.set(kept('sound') !== 'off');
  // the camera flies freely, or glides along the road by itself
  const eye = { yaw: 0, tilt: 0, pace: 8, glide: false, s: 0 }, at = camera.position, v = new THREE.Vector3(), want = new THREE.Vector3(), front = new THREE.Vector3(), spot = new THREE.Vector3(), held = new Set(), [x0, z0, x1, z1] = world.box; let clock = 0, drag = false, bent = 0;
  const roadYaw = s => { const a = road.dir(max(0, s - 3)), b = road.dir(min(road.length - 1, s + 7)); return Math.atan2(a[0] + b[0], a[1] + b[1]); }, wrap = a => Math.atan2(sin(a), cos(a));
  const go = (s, d = -2, h = 1.7, turn = 0, tilt = road.slope(s) * 0.8) => { const p = road.point(s, d); at.set(p[0], max(world.height(p[0], p[2]), Math.abs(d) < 4 ? p[1] : -1e9) + h, p[2]); eye.yaw = roadYaw(s) + turn; eye.tilt = tilt; v.set(0, 0, 0); eye.s = s; bent = turn; }, visit = i => { glide(false); go(...PLACES[i].slice(1)); };
  function glide(on) { if (on && !eye.glide) { let best = 1e9; for (let s = FROM + 60; s < TO - 60; s += 2) { const p = road.point(s), d = Math.hypot(p[0] - at.x, p[2] - at.z); if (d < best) { best = d; eye.s = s; } } bent = 0; } eye.glide = on; draw(); }
  const step = dt => {
    const on = (...k) => k.some(c => held.has(c)) ? 1 : 0, ahead = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), left = on('KeyA', 'ArrowLeft') - on('KeyD', 'ArrowRight'), up = on('KeyE') - on('KeyQ', 'KeyC'); if (eye.glide && (ahead || left || up)) glide(false);
    if (eye.glide) { eye.s += 13 * dt; if (eye.s > TO - 60) eye.s = FROM + 60; const p = road.point(eye.s, -2), k = 1 - exp(-dt * 7); spot.set(p[0], p[1] + 1.7, p[2]); if (spot.distanceTo(at) > 60) at.copy(spot); else at.lerp(spot, k); eye.yaw += wrap(roadYaw(eye.s) + bent - eye.yaw) * (1 - exp(-dt * 4)); v.set(0, 0, 0); }
    else { const c = cos(eye.tilt), fast = eye.pace * (on('ShiftLeft', 'ShiftRight') ? 4 : 1); want.set(sin(eye.yaw) * c * ahead + cos(eye.yaw) * left, sin(eye.tilt) * ahead + up, cos(eye.yaw) * c * ahead - sin(eye.yaw) * left); if (want.lengthSq() > 1) want.normalize(); v.lerp(want.multiplyScalar(fast), 1 - exp(-dt * 8)); at.addScaledVector(v, dt); at.x = max(x0 - 200, min(x1 + 200, at.x)); at.z = max(z0 - 200, min(z1 + 200, at.z)); at.y = max(world.height(at.x, at.z) + 0.5, min(1450, at.y)); } // never into the ground
    const c = cos(eye.tilt); front.set(sin(eye.yaw) * c, sin(eye.tilt), cos(eye.yaw) * c); camera.lookAt(spot.copy(at).add(front));
  };
  const mute = off => { sound.set(!off); keep('sound', off ? 'off' : 'on'); draw(); };
  function draw() {
    const p = $('#panel'), row = (name, ...x) => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = t(name); d.append(b, ...x); p.append(d); }, btn = (text, on, f) => { const b = document.createElement('button'); b.textContent = text; b.className = on ? 'on' : ''; b.onclick = () => { f(); b.blur(); }; return b; }; p.innerHTML = '';
    row('Go to', ...PLACES.map(([name], i) => btn(`${i + 1} ${t(name)}`, false, () => visit(i)))); row('Glide', btn(t('On'), eye.glide, () => glide(true)), btn(t('Off'), !eye.glide, () => glide(false))); row('Sound', btn(t('On'), sound.on, () => mute(false)), btn(t('Off'), !sound.on, () => mute(true)));
    const T = document.createElement('table'); for (const [k, v] of [[t('Click'), 'Look with the mouse'], ['Esc', 'Mouse free again'], ['W A S D', 'Fly'], ['E Q', 'Up, down'], ['Shift', 'Faster'], [t('Wheel'), 'Change speed'], [t('Space'), 'Glide along the road'], ['M', 'Sound on, off'], ['H', 'Hide this']]) { const q = T.insertRow(); q.insertCell().textContent = k; q.insertCell().textContent = t(v); } p.append(T); p.append(btn(LANG === 'tr' ? 'English' : 'Türkçe', false, () => { keep('lang', LANG === 'tr' ? 'en' : 'tr'); location.reload(); }));
  }
  visit(0); if (kept('panel') === 'off') $('#panel').hidden = true;
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); held.add(e.code); if (e.repeat) return; if (e.code === 'KeyH') { $('#panel').hidden = !$('#panel').hidden; keep('panel', $('#panel').hidden ? 'off' : 'on'); } else if (e.code === 'KeyM') mute(sound.on); else if (e.code === 'Space') glide(!eye.glide); else if (/^Digit[1-9]$/.test(e.code)) visit(e.code[5] - 1); });
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sound.start(world));
  addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear());
  // a click catches the mouse. Where the browser does not allow that, hold the button and move
  const dom = view.renderer.domElement; dom.addEventListener('pointerdown', () => { drag = true; try { dom.requestPointerLock()?.catch?.(() => {}); } catch {} }); addEventListener('pointerup', () => { drag = false; });
  addEventListener('mousemove', e => { if (!drag && document.pointerLockElement !== dom || Math.hypot(e.movementX, e.movementY) > 300) return; const x = -e.movementX * 0.0024; if (eye.glide) bent = wrap(bent + x); eye.yaw += x; eye.tilt = max(-1.5, min(1.5, eye.tilt - e.movementY * 0.0024)); }); // one huge jump is a mistake of the browser
  dom.addEventListener('wheel', e => { eye.pace = max(1.5, min(40, eye.pace * exp(-e.deltaY * 0.0015))); }, { passive: true });
  function frame(dt) { clock += dt; step(dt); spot.copy(at).addScaledVector(front.setY(0).normalize(), 45); spot.y = world.height(spot.x, spot.z) + 1.5; view.focus(spot); world.update(camera, dt); sound.update(at, eye.yaw, eye.tilt, dt); view.render(clock); }
  window.touge = { sound, road, view, world, eye, go, frame, hold: false }; // for tests
  frame(0); await view.warm(); let last = performance.now(); requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); if (now - last < 15 || window.touge.hold) return; const dt = min(0.05, (now - last) / 1000); last = now; frame(dt); }); // 60 pictures a second are enough
  cover(''); document.body.classList.add('ready');
}
start().catch(e => { console.error(e); cover(t('The game could not start'), String(e.message || e)); });
