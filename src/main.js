// Start and loop. Only the map for now: you walk or glide along the road and look around.
import * as THREE from '../lib/three.module.min.js';
import { makeRoad } from './rules/road.js'; import { createPixelView } from './look/pixel.js'; import { makeWorld } from './world/world.js'; import { loadCar } from './cars/cars.js'; import { t, LANG, keep, kept } from './ui/lang.js';
const $ = s => document.querySelector(s), cover = (a, b = '') => { $('#cover').hidden = !a; $('#cover').innerHTML = ''; if (a) { $('#cover').append(a); const s = document.createElement('small'); s.textContent = b; $('#cover').append(s); } };
document.documentElement.lang = LANG; cover(t('Loading') + '...');
const PLACES = [['Parking area', 34], ['First bend', 700], ['The view', 2600], ['Hairpins', 5000], ['Down to Ikaho', 5800]], { min, max, sin, cos, exp } = Math;
async function start() {
  const json = f => fetch('./data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }), [line, heights, land] = await Promise.all(['road.json', 'heights.json', 'land.json'].map(json)), road = makeRoad(line, heights);
  const view = createPixelView($('#view')), { scene, camera } = view, world = await makeWorld(view, road, land);
  for (const [kind, s, d, turn] of [['ae86', 40, 20, 0.5], ['r34', 46, 24, 0.35]]) { const car = await loadCar(kind), p = road.point(s, d), f = road.dir(s); car.position.set(p[0], road.val(road.y, s), p[2]); car.rotation.y = Math.atan2(f[0], f[1]) + turn; scene.add(car); } // only parked, to look at
  // the walk: s along the road, d to the left, h above the ground, turn and tilt of the head
  const eye = { s: PLACES[3][1], d: -2, h: 1.7, turn: 0, tilt: 0, v: 0, side: 0, glide: false }, held = new Set(), at = new THREE.Vector3(), front = new THREE.Vector3(); let yaw = null, high = null, clock = 0, drag = null;
  const go = (s, d = -2) => { Object.assign(eye, { s, d, h: 1.7, turn: 0, tilt: 0, v: 0, side: 0 }); yaw = high = null; }, glide = v => { eye.glide = v; draw(); };
  const step = dt => {
    const on = (...k) => k.some(c => held.has(c)) ? 1 : 0, fast = on('ShiftLeft', 'ShiftRight') ? 4 : 1, want = (on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown')) * 9 * fast || (eye.glide ? 13 : 0), k = 1 - exp(-dt * 5); eye.v += (want - eye.v) * k; eye.side += ((on('KeyA', 'ArrowLeft') - on('KeyD', 'ArrowRight')) * 5 * fast - eye.side) * k; eye.h = max(0.4, min(120, eye.h + (on('KeyE') - on('KeyQ')) * 4 * fast * dt));
    const back = cos(eye.turn) < 0 ? -1 : 1; eye.s = max(1, min(road.length - 2, eye.s + eye.v * back * dt)); eye.d = max(-45, min(45, eye.d + eye.side * back * dt)); // forward is where you look
    const a = road.dir(max(0, eye.s - 3)), b = road.dir(min(road.length - 1, eye.s + 7)), w = Math.atan2(a[0] + b[0], a[1] + b[1]); yaw = yaw === null ? w : yaw + Math.atan2(sin(w - yaw), cos(w - yaw)) * k; const p = road.point(eye.s, eye.d), y = max(Math.abs(eye.d) < 6 ? p[1] : -1e9, world.height(p[0], p[2])) + eye.h; high = high === null ? y : high + (y - high) * (1 - exp(-dt * 8));
    camera.position.set(p[0], high, p[2]); const q = yaw + eye.turn, c = cos(eye.tilt); front.set(sin(q) * c, sin(eye.tilt) - road.slope(eye.s) * -0.5 * back, cos(q) * c); camera.lookAt(at.copy(camera.position).add(front));
  };
  function draw() {
    const p = $('#panel'), row = (name, ...x) => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = t(name); d.append(b, ...x); p.append(d); }, btn = (text, on, f) => { const b = document.createElement('button'); b.textContent = text; b.className = on ? 'on' : ''; b.onclick = () => { f(); b.blur(); }; return b; }; p.innerHTML = '';
    row('Go to', ...PLACES.map(([name, s], i) => btn(`${i + 1} ${t(name)}`, false, () => go(s)))); row('Glide', btn(t('On'), eye.glide, () => glide(true)), btn(t('Off'), !eye.glide, () => glide(false)));
    const T = document.createElement('table'); for (const [k, v] of [['W S', 'Walk'], ['A D', 'Step aside'], ['E Q', 'Up, down'], ['Shift', 'Faster'], [t('Mouse'), 'Hold and look around'], ['H', 'Hide this']]) { const q = T.insertRow(); q.insertCell().textContent = k; q.insertCell().textContent = t(v); } p.append(T); p.append(btn(LANG === 'tr' ? 'English' : 'Türkçe', false, () => { keep('lang', LANG === 'tr' ? 'en' : 'tr'); location.reload(); }));
  }
  draw(); if (kept('panel') === 'off') $('#panel').hidden = true;
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); held.add(e.code); if (e.repeat) return; if (e.code === 'KeyH') { $('#panel').hidden = !$('#panel').hidden; keep('panel', $('#panel').hidden ? 'off' : 'on'); } else if (e.code === 'Space') glide(!eye.glide); else if (/^Digit[1-5]$/.test(e.code)) go(PLACES[e.code[5] - 1][1]); });
  addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear());
  const dom = view.renderer.domElement; dom.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; dom.setPointerCapture(e.pointerId); }); dom.addEventListener('pointermove', e => { if (!drag) return; eye.turn -= (e.clientX - drag[0]) * 0.004; eye.tilt = max(-1.3, min(1.3, eye.tilt - (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { drag = null; });
  function frame(dt) { clock += dt; step(dt); camera.getWorldDirection(front); view.focus(at.copy(camera.position).addScaledVector(front.setY(0).normalize(), 45)); world.update(camera, clock); view.render(clock); }
  window.touge = { road, view, world, eye, go, frame, hold: false }; // for tests
  frame(0); await view.warm(); let last = performance.now(); requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); if (now - last < 15 || window.touge.hold) return; const dt = min(0.05, (now - last) / 1000); last = now; frame(dt); }); // 60 pictures a second are enough
  cover(''); document.body.classList.add('ready');
}
start().catch(e => { console.error(e); cover(t('The game could not start'), String(e.message || e)); });
