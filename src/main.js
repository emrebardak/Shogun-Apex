// Start, loop and states. Stage 1: only driving.
import * as THREE from '../lib/three.module.min.js';
import { makeRoad } from './rules/road.js'; import { newCar, putBack, run, speed, angle } from './rules/car.js';
import { keys, used, onKey } from './keys.js'; import { makeCamera } from './camera.js'; import { loadCar } from './cars/cars.js'; import { makeMarks } from './look/marks.js'; import { racingLine } from './rules/line.js'; import { makeGuide } from './look/guide.js'; import { greyWorld } from './world/grey.js'; import { t, LANG, keep, kept } from './ui/lang.js';
const $ = s => document.querySelector(s), cover = (a, b = '') => { $('#cover').hidden = !a; $('#cover').innerHTML = ''; if (a) { $('#cover').append(a); const s = document.createElement('small'); s.textContent = b; $('#cover').append(s); } };
document.documentElement.lang = LANG; cover(t('Loading') + '...');
const SECTIONS = [['Parking area', 34], ['Section 1', 100], ['Section 2', 2600], ['Hairpins', 4900], ['Section 4', 5800]], RUNS = { upper: ['Upper half', 90, 3800], lower: ['Lower half', 3800, 7700], full: ['Whole road', 90, 7700] };
async function start() {
  const json = f => fetch('./data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }), [line, ground] = await Promise.all([json('road.json'), json('heights.json')]), road = makeRoad(line, ground);
  const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(56, 1, 0.3, 3000), sun = new THREE.DirectionalLight('#ffd0a0', 2.6); scene.background = new THREE.Color('#f0a97c'); scene.fog = new THREE.Fog('#f0a97c', 120, 1100);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.04; Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 160 }); scene.add(sun, sun.target, new THREE.HemisphereLight('#ffe0c8', '#7a6a90', 1.5)); const toSun = new THREE.Vector3(-0.32, 0.42, -0.85).normalize();
  greyWorld(scene, road); const marks = makeMarks(road, new THREE.MeshBasicMaterial({ color: '#35313c', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); scene.add(marks.mesh);
  const guide = makeGuide(road, racingLine(road)); scene.add(guide.mesh); guide.mesh.visible = kept('line') !== 'off';
  const shown = {}; for (const k of ['ae86', 'r34']) { shown[k] = await loadCar(k); shown[k].paint(0); shown[k].root.visible = false; scene.add(shown[k].root); }
  const chase = makeCamera(camera, road, renderer.domElement);
  let kind = kept('car') === 'r34' ? 'r34' : 'ae86', c = newCar(kind, road, 40, 20, 0.5), paused = false, clock = null, ended = null, note = '', noteFor = 0, course = RUNS[kept('run')] ? kept('run') : 'upper'; c.manual = kept('gears') === 'manual'; shown[kind].root.visible = true;
  const say = (s, d = 1.6) => { note = s; noteFor = d; }, go = s => { putBack(c, road, s); if (s < 70) { const n = newCar(kind, road, 40, 20, 0.5); n.manual = c.manual; c = n; } chase.reset(); clock = ended = null; }, bestKey = () => `best-${course}-${kind}`;
  const pick = k => { const o = c; shown[kind].root.visible = false; kind = k; shown[k].root.visible = true; c = newCar(k, road, o.s, o.d); c.a = o.a; c.manual = o.manual; keep('car', k); clock = null; draw(); }, gears = m => { c.manual = m; if (!m && c.gear < 1) c.gear = 1; keep('gears', m ? 'manual' : 'auto'); draw(); };
  const showLine = v => { guide.mesh.visible = v; keep('line', v ? 'on' : 'off'); draw(); };
  function draw() { // the panel for the test drive
    const p = $('#panel'), row = (name, ...x) => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = t(name); d.append(b, ...x); p.append(d); }, btn = (text, on, f) => { const b = document.createElement('button'); b.textContent = text; b.className = on ? 'on' : ''; b.onclick = () => { f(); b.blur(); }; return b; }; p.innerHTML = '';
    row('Car', btn('Suzume 1600', kind === 'ae86', () => pick('ae86')), btn('Raijin GT', kind === 'r34', () => pick('r34'))); row('Gearbox', btn(t('Automatic'), !c.manual, () => gears(false)), btn(t('Manual'), c.manual, () => gears(true)));
    row('Run', ...Object.entries(RUNS).map(([id, [name]]) => btn(t(name), id === course, () => { course = id; keep('run', id); go(id === 'lower' ? RUNS.lower[1] - 30 : 40); draw(); })));
    row('Racing line', btn(t('On'), guide.mesh.visible, () => showLine(true)), btn(t('Off'), !guide.mesh.visible, () => showLine(false)));
    row('Go to', ...SECTIONS.map(([name, s], i) => btn(`${i} ${t(name.replace(/ \d$/, ''))}${/ \d$/.test(name) ? name.slice(-2) : ''}`, false, () => go(s))));
    const T = document.createElement('table'); for (const [k, v] of [['W A S D / ← ↑ ↓ →', 'Throttle, brake, steer'], [t('Space'), 'Handbrake'], ['E / Q', 'Gear up, down'], ['R', 'Back on the road'], ['L', 'Racing line'], ['P', 'Pause'], ['H', 'Hide this']]) { const q = T.insertRow(); q.insertCell().textContent = k; q.insertCell().textContent = t(v); } p.append(T);
    const m = document.createElement('div'); m.textContent = t('Follow the arrows on the road: green throttle, yellow lift, red brake.'); p.append(m); p.append(btn(LANG === 'tr' ? 'English' : 'Türkçe', false, () => { keep('lang', LANG === 'tr' ? 'en' : 'tr'); location.reload(); }));
  }
  draw(); const pause = v => { paused = v; cover(v && t('Paused'), t('Click or press P to go on')); }; $('#cover').onclick = () => paused && pause(false); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  onKey((k, d) => { if (!d) return; if (k === 'KeyP' || k === 'Escape') pause(!paused); else if (k === 'KeyR') { putBack(c, road); chase.reset(); } else if (k === 'KeyL') showLine(!guide.mesh.visible); else if (k === 'KeyH') $('#panel').hidden = !$('#panel').hidden; else if (/^Digit[0-4]$/.test(k)) go(SECTIONS[+k[5]][1]); });
  const size = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  const el = { kmh: $('#kmh'), gear: $('#gear'), revs: $('#revs'), bar: $('#revs i'), slide: $('#slide'), time: $('#time'), say: $('#say') }, put = (e, s) => { if (e.textContent !== s) e.textContent = s; }, stamp = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  function frame(dt, k = keys()) {
    const was = c.s; if (!paused) { if (run(c, k, road, dt)) used(); marks.update(c); const [, from, to] = RUNS[course]; if (was < from && c.s >= from && c.s - was < 5) { clock = 0; ended = null; } if (clock !== null && ended === null) { clock += dt; if (c.s >= to) { ended = clock; const old = parseFloat(kept(bestKey())); if (!(old <= ended)) { keep(bestKey(), ended.toFixed(2)); say(t('New best time'), 4); } } } if (c.refused > 0.2) say(t('Too fast for that gear'), 1); if (c.still > 3) say(t('Press R to get back on the road'), 0.3); noteFor -= dt; }
    shown[kind].update(c, road, paused ? 0 : dt); const at = shown[kind].root.position; chase.update(c, at, dt); guide.update(c.s, speed(c)); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(toSun, 80);
    const a = Math.abs(angle(c)) * 57.3; put(el.kmh, String(Math.round(speed(c) * 3.6))); put(el.gear, c.gear < 0 ? 'R' : c.wait > 0 ? '-' : String(c.gear)); const q = c.rpm / c.spec.red; el.bar.style.width = Math.min(100, q * 100) + '%'; el.revs.className = q > 0.93 ? 'hot' : ''; put(el.slide, a > 8 && speed(c) > 4 ? Math.round(a) + '°' : ''); const best = parseFloat(kept(bestKey())); put(el.time, clock === null ? (best ? `${t('Best')} ${stamp(best)}` : '') : ended !== null ? `${t('Finish')} ${stamp(ended)}` : stamp(clock)); put(el.say, noteFor > 0 ? note : '');
    renderer.render(scene, camera);
  }
  window.touge = { get car() { return c; }, road, frame, go, pick, renderer, chase, scene, camera, hold: false }; // for tests
  frame(0); let last = performance.now(); requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); if (now - last < 7.6 || window.touge.hold) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); }); // above 120 Hz every second picture is enough
  cover(''); document.body.classList.add('ready');
}
start().catch(e => { console.error(e); cover(t('The game could not start'), String(e.message || e)); });
