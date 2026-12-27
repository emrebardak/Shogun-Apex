// The game around the car: menu, run, pause and result. All calls into src/drift/ stand in this file.
import * as THREE from '../../lib/three.module.min.js';
import { newDrift, runDrift } from '../drift/drift.js'; import { keys, used, onKey } from '../drift/keys.js'; import { makeDriftCamera, VIEW } from '../drift/camera.js'; import { makeSound, newEngine, turnEngine, LOUD } from '../drift/sound.js'; import { loadCar } from '../drift/car-model.js'; import { CAR } from '../drift/cars.js'; import { CARS as ENGINE } from '../drift/engine-voice.js'; import { makeMarks } from '../drift/marks.js'; import { makeFlames } from '../drift/flames.js'; import { makeHud } from '../drift/hud.js'; import { newScore } from '../drift/score.js';
import { RUNS, SECTIONS, HARD, border, points, newRun, runRun, better, follow, sectionAt } from './run.js'; import { pixelate, U } from '../look/pixel.js'; import { LEVELS } from '../look/smoke.js'; import { t, LANG, keep, kept } from '../ui/lang.js';
const { min, max, abs, sin, cos, exp, ceil, round, atan2 } = Math, $ = s => document.querySelector(s), w = s => s;
const SHAKE = { [w('off')]: 0, [w('low')]: 0.35, [w('full')]: 1 }, MOST_SHAKE = VIEW.shake, CARS = Object.entries(CAR).map(([k, v]) => [k, v.name]), stamp = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`, whole = n => round(n).toLocaleString(LANG);
const el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; };
const HINTS = [[w('Hold W to drive'), c => c.v > 9], [w('In a corner hold A or D together with W: the car starts to drift'), c => c.side], [w('Keep W held. A and D change the angle'), (c, p) => p.time > 2], [w('Space, the handbrake, starts a drift faster. Drift close to the rail for more points'), (c, p, held) => held > 7]];
const THANKS = [[w('Road line'), ['OpenStreetMap contributors, ODbL', 'https://www.openstreetmap.org/copyright']], [w('Heights'), ['国土地理院 地理院タイル（標高タイル）を加工して作成', 'https://maps.gsi.go.jp/development/ichiran.html']],
  [w('Cars'), ['IvOfficial, CC BY 3.0', 'https://poly.pizza/m/ZEFWmOPSgh'], ['Mitya Petrov, CC BY 4.0', 'https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43'], ['Garage K, CC BY 4.0', 'https://sketchfab.com/3d-models/nissan-silvia-s14-f1a862c07b9048f0bcee641d13643bec'], ['SheldonJ99, CC BY 4.0', 'https://sketchfab.com/3d-models/mazda-rx7-stylised-898e9be8c8964f6298188a2901216e80'], ['thcyrax', 'https://sketchfab.com/3d-models/vehicle-subaru-brz-rocket-bunny-1563ba1fc4594e4298ac79cb376bbbbb']],
  [w('Crow'), ['Poly by Google, CC BY 3.0', 'https://poly.pizza/m/1MIvWQ5Q3R9']], [w('Clouds'), ['Greg Zaal, Poly Haven, CC0', 'https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky']],
  [w('Sounds'), ['InspectorJ, CC BY 4.0', 'https://freesound.org/s/365921/'], ['FreeToUseSounds, CC BY 3.0', 'https://freesound.org/s/399916/'], ['Jonas_Jocys, CC BY 4.0', 'https://freesound.org/s/457733/'], ['klankbeeld, CC BY 4.0', 'https://freesound.org/s/873008/'], ['Dan_AudioFile, CC BY 4.0', 'https://freesound.org/s/592413/'], ['dezoris, CC BY 4.0', 'https://freesound.org/s/191194/'], ['Fuser10, Sampling Plus 1.0', 'https://freesound.org/s/100791/'], ['Cinetony, warukunai, straget, dezoris, editboy23, t33kno, EwanPenman11, audible-edge, lovretta, ulose2piranha, CC0', 'https://freesound.org']], ['Three.js, Jersey 10', ['MIT, OFL', 'https://threejs.org']]]; // changed: cars, crow and sounds. No car names in the game itself

export async function makeGame({ view, road, world, air, look }) { // air: the sounds of the mountain. look: called when the free camera begins and ends
  const { scene, camera } = view, models = {}, flames = {}, num = k => { const v = +kept(k); return Number.isInteger(v) ? v : 0; };
  const paint = {}; await Promise.all(CARS.map(async ([k]) => { const m = models[k] = await loadCar(k, x => pixelate(x)); paint[k] = CAR[k].paint[num('paint-' + k)] ? num('paint-' + k) : 0; m.paint(paint[k]); m.root.traverse(o => { o.castShadow = false; }); m.root.visible = false; scene.add(m.root); flames[k] = makeFlames(m); })); // its shadow is calculated in pixel.js: the shadow picture of the map is made only every 8 m
  const marks = makeMarks(road, new THREE.MeshBasicMaterial({ color: '#8a8299', fog: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); scene.add(marks.mesh); // darkens the road and leaves its alpha, the outlines need it
  const checks = new THREE.Mesh(new THREE.BufferGeometry(), pixelate(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))); checks.frustumCulled = false; checks.receiveShadow = true; scene.add(checks);
  function lines(...at) { // start and finish: two rows of black and white across the road
    const pos = [], col = [], nor = [], idx = []; for (const s of at) for (let r = 0; r < 2; r++) { const h = road.halfAt(s) - 0.5, n = round(h * 4), d = 2 * h / n; for (let i = 0; i < n; i++) { const k = pos.length / 3, v = (i + r) % 2 ? 0.82 : 0.03; for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const p = road.point(s + (r + a) * 0.5, -h + (i + b) * d); pos.push(p[0], p[1] + 0.025, p[2]); nor.push(0, 1, 0); col.push(v, v, v); } idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); checks.geometry.dispose(); checks.geometry = g; checks.visible = at.length > 0;
  }
  lines(90, 3800); // something to draw while the shaders are made

  const chase = makeDriftCamera(camera), hud = makeHud(), wide = camera.fov, race = el('div', { id: 'race', className: 'box' }), say = el('div', { id: 'say', className: 'box' }), menu = el('div', { id: 'menu', className: 'box' }); hud.box.querySelector('.sum').childNodes.forEach(n => { if (n.nodeType === 3) n.data = t(n.data.trim()) + ' '; }); document.body.append(race, say, menu);
  race.innerHTML = '<b></b><span></span><div><i></i></div>'; const [clock, where, bar] = [race.querySelector('b'), race.querySelector('span'), race.querySelector('i')], put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  let state = 'menu', kind = CARS.some(([k]) => k === kept('car')) ? kept('car') : 'ae86', id = RUNS[kept('run')] ? kept('run') : 'upper', from = 0, c, engine = newEngine(), score = newScore(), run = newRun(id), time = 0, lift = 0, note = '', noteFor = 0, still = 0, hint = kept('taught') ? HINTS.length : 0, hintFor = 0, over = 0, why = '', news = 0, gauge = 0, odd = false, result = null, sheet = '';
  let shake = 1; const shaking = v => { v = Object.hasOwn(SHAKE, v) ? v : matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'full'; shake = SHAKE[v]; VIEW.shake = MOST_SHAKE * shake; }; shaking(kept('shake')); // the engine at its limit, and hits
  world.smoke.level = kept('smoke') || 'medium'; const saved = k => { try { return JSON.parse(kept(k)); } catch { return null; } }, bestOf = i => saved(`run-${i}-${kind}`), tell = (s, d = 2.5) => { note = s; noteFor = d; };

  // The car's own sound has its own part of the browser, so a pause silences it at once
  let ctx = null, voice = null; const loud = () => { LOUD.volume = air.on ? air.volume * 86 : 0; }, hear = on => { if (ctx) on && !document.hidden ? ctx.resume() : ctx.suspend(); };
  function wake() { loud(); if (ctx) return hear(true); try { ctx = new AudioContext(); } catch { return; } const first = kind; makeSound(ctx, first, v => flames[kind].fire(v)).then(s => { voice = s; if (kind !== first) swap(); }, e => console.error('No car sound:', e)); }

  const swap = () => voice?.car(kind).catch(e => console.error('No car sound:', e)); // each engine is fetched when its car is chosen

  const place = (s, d = 0, turn = 0) => { const p = road.point(s, d), q = road.dir(s); c = newDrift(p[0], p[2], atan2(q[0], q[1]) + turn, 0, kind); Object.assign(c, { s, d, y: p[1], gap: 9, touch: 0 }); world.smoke.clear(); marks.clear(); chase.reset(); still = lift = 0; };
  const back = () => { points(score, c, HARD + 1, 0); place(max(12, min(road.length - 20, c.s))); }; // R: on the road again, the clock goes on
  function show(k) { kind = k; for (const [n] of CARS) models[n].root.visible = n === k && state !== 'look'; }
  function begin() { // a new run
    state = 'drive'; menu.hidden = true; document.activeElement?.blur?.(); const [, a, b] = RUNS[id], at = id === 'free' ? max(a, SECTIONS[from][1] + 15) : a; run = newRun(id); id === 'free' ? lines() : lines(a + 2.6, b); place(at); engine = newEngine(); score = newScore(max(0, Number(kept('drift-' + kind)) || 0)); result = null; over = 0; tell(id === 'free' ? t(RUNS.free[0]) : t('The clock starts when you drive')); used(); show(kind); wake(); }
  function home() { state = 'menu'; look(false); place(58, 22, 2.6); camera.fov = wide; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); lines(); show(kind); hear(false); sheet = ''; draw(); }
  const pause = () => { if (state !== 'drive') return; state = 'pause'; hear(false); draw(); }, go = () => { state = 'drive'; menu.hidden = true; document.activeElement?.blur?.(); used(); wake(); }, roam = () => { state = 'look'; menu.hidden = true; show(kind); hear(false); lines(); look(true); };

  // The menu, also for pause and result
  const btn = (text, on, f, set = {}) => el('button', { className: on ? 'on' : '', onclick: f, ...set }, text), row = (name, ...x) => el('div', { className: 'row' }, el('b', {}, t(name)), ...x), again = f => () => { f(); draw(); };
  function settings() {
    const slide = el('input', { type: 'range', min: 0, max: 100, step: 5 }); slide.value = air.volume * 100; slide.setAttribute('aria-label', t('Volume')); slide.oninput = () => { air.set(true, slide.value / 100); keep('volume', slide.value / 100); keep('sound', 'on'); loud(); };
    const mute = on => again(() => { air.set(on); keep('sound', on ? 'on' : 'off'); loud(); });
    return [row('Smoke', ...Object.keys(LEVELS).map(l => btn(t(l), l === world.smoke.level, again(() => { world.smoke.level = l; keep('smoke', l); })))), row('Shake', ...Object.keys(SHAKE).map(l => btn(t(l), SHAKE[l] === shake, again(() => { shaking(l); keep('shake', l); })))), row('Sound', btn(t('On'), air.on, mute(true)), btn(t('Off'), !air.on, mute(false))), row('Volume', slide)];
  }
  [w('light'), w('medium'), w('dense'), w('Total'), w('Best drift')];
  const table = () => el('table', {}, ...[['W S', t('Gas, brake')], ['A D', t('Steer, and the angle in a drift')], [t('Space'), t('Handbrake')], ['R', t('Back on the road')], ['Esc', t('Pause')], ['M', t('Sound on, off')]].map(r => el('tr', {}, ...r.map(x => el('td', {}, x)))));
  function draw() {
    const focus = [...menu.querySelectorAll('button, input')].indexOf(document.activeElement); menu.hidden = false; const title = (a, b) => [el('h1', {}, a), el('p', {}, b)];
    if (state === 'pause') menu.replaceChildren(...title(t('Paused'), t(RUNS[id][0])), el('div', { className: 'big' }, btn(t('Go on'), true, go), btn(t('Start again'), false, begin), btn(t('Menu'), false, home)), ...settings(), table());
    else if (state === 'done') { const { r, total, drift, was, now } = result, line = (a, b, c = '') => el('tr', {}, el('td', {}, a), el('td', {}, b), el('td', { className: 'new' }, c)), best = v => v ? `${t('Best')} ${v}` : '';
      menu.replaceChildren(...title(t('Finish'), `${t(RUNS[id][0])}, ${CARS.find(([k]) => k === kind)[1]}`), el('table', { className: 'sums' }, line(t('Time'), stamp(r.time), now.time ? t('New best') : best(stamp(now.best.time))), line(t('Points'), whole(total), now.score ? t('New best') : best(now.best.score && whole(now.best.score))), line(t('Best drift'), whole(drift)), ...Object.entries(r.splits).map(([i, v]) => { const o = was?.splits?.[i], q = Number.isFinite(o) ? v - o : null; return line(t(SECTIONS[i][0]), stamp(v), q === null ? '' : `${q < 0 ? '-' : '+'}${abs(q).toFixed(1)}`); })), el('div', { className: 'big' }, btn(t('Start again'), true, begin), btn(t('Menu'), false, home))); }
    else if (sheet === 'credits') menu.replaceChildren(...title(t('Credits'), t('Models and sounds were changed for the game')), ...THANKS.map(([name, ...x]) => el('div', { className: 'thanks' }, el('b', {}, t(name)), ...x.map(([text, href]) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text)))), el('div', { className: 'big' }, btn(t('Back'), true, again(() => { sheet = ''; }))));
    else { const b = bestOf(id), best = id === 'free' ? t('No clock. Start where you like') : b?.time ? `${t('Best')} ${stamp(b.time)}, ${whole(b.score || 0)} ${t('points')}` : t('Not finished yet');
      menu.replaceChildren(...title('Touge', t('Mount Haruna at sunset')), row('Car', ...CARS.map(([k, name]) => btn(name, k === kind, again(() => { show(k); place(58, 22, 2.6); keep('car', k); swap(); })))),
        row('Colour', ...CAR[kind].paint.map(([a, b], i) => { const s = btn('', i === paint[kind], again(() => { paint[kind] = i; models[kind].paint(i); keep('paint-' + kind, i); }), { className: `paint${i === paint[kind] ? ' on' : ''}` }); s.setAttribute('aria-label', `${t('Colour')} ${i + 1}`); s.style.background = b ? `linear-gradient(${a} 60%, ${b} 60%)` : a; return s; })),
        row('Run', ...Object.entries(RUNS).map(([k, [name]]) => btn(t(name), k === id, again(() => { id = k; keep('run', k); })))), ...(id === 'free' ? [row('Start at', ...SECTIONS.map(([name], i) => btn(t(name), i === from, again(() => { from = i; }))))] : []), el('p', {}, best),
        el('div', { className: 'big' }, btn(t('Start'), true, begin), btn(t('Look around'), false, roam)), ...settings(), table(), el('div', { className: 'row' }, btn(t('Credits'), false, again(() => { sheet = 'credits'; })), btn(LANG === 'tr' ? 'English' : 'Türkçe', false, () => { keep('lang', LANG === 'tr' ? 'en' : 'tr'); location.reload(); }))); }
    const all = menu.querySelectorAll('button, input'); (all[focus] || menu.querySelector('.big button'))?.focus({ preventScroll: true });
  }

  // Keys while driving come through keys.js. In the menu they stay with the page
  const mute = () => { air.set(!air.on); keep('sound', air.on ? 'on' : 'off'); loud(); if (!menu.hidden) draw(); };
  onKey((k, d) => { if (!d || state !== 'drive') return; if (k === 'Escape' || k === 'KeyP') pause(); else if (k === 'KeyR') back(); else if (k === 'KeyM') mute(); });
  function key(e) { // returns true when the key is used here
    if (e.repeat) return false; if (state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) go(); else if (state === 'look' && e.code === 'Escape') home(); else if (state === 'menu' && sheet && e.code === 'Escape') { sheet = ''; draw(); } else if (state !== 'look' && e.code === 'KeyM') mute(); else return false; return true; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); hear(false); } else hear(state === 'drive' || state === 'done'); }); addEventListener('blur', pause);

  const spot = new THREE.Vector3(), aim = new THREE.Vector3();
  function finish() { state = 'done'; points(score, { ...c, b: 0, spun: 0 }, 0, 9); const old = bestOf(id), now = better(old, run, score.total); keep(`run-${id}-${kind}`, JSON.stringify(now.best)); result = { r: run, total: score.total, drift: score.top || 0, was: old, now }; over = 1.6; }
  function frame(dt, given) {
    time += dt; const m = models[kind]; let k = given || keys();
    if (state === 'pause') dt = 0; // the picture stays, only wind and birds stop too
    if (state === 'done') k = { ...follow(c, road), gas: 0, brake: +(c.v > 0.5) }; /* a held brake would drive backwards */ if (state === 'menu') k = { gas: 0, brake: 0, steer: 0, hand: false };
    let hard = 0, banked = 0; if (dt && state !== 'menu') { const n = max(1, ceil(dt * 60 - 0.01)); for (let i = 0; i < n; i++) { runDrift(c, k, dt / n); hard = max(hard, border(c, road, dt / n)); } used(); }
    if (dt && state === 'drive') {
      banked = points(score, c, hard, dt); if (banked) why = banked > 0 ? '' : hard > HARD ? w('Hit!') : w('Spin!'); if (banked > 0) { score.top = max(score.top || 0, score.won); if (score.best > (Number(kept('drift-' + kind)) || 0)) keep('drift-' + kind, score.best); }
      const at = run.at, done = runRun(run, c, dt); if (done) { const o = bestOf(id)?.splits?.[at], q = run.splits[at]; tell(`${t(done)} ${stamp(q)}${Number.isFinite(o) ? `  ${q < o ? '-' : '+'}${abs(q - o).toFixed(1)}` : ''}`, 4); } if (run.done) finish();
      still = abs(c.v) < 1 && (k.gas || c.touch) ? still + dt : 0; if (still > 2.5) tell(t('Press R to get back on the road'), 0.4);
      if (hint < HINTS.length) { hintFor += dt; if (hintFor > 1 && HINTS[hint][1](c, score, hintFor)) { hint++; hintFor = 0; if (hint === HINTS.length) keep('taught', 'yes'); } }
    }
    if (over > 0 && (over -= dt) <= 0) { draw(); }
    m.update(c, road, dt); m.root.updateMatrixWorld(true); U.uCar.value.copy(m.root.matrixWorld).invert(); U.uCarSun.value.copy(U.uLight.value).transformDirection(U.uCar.value);
    const at = m.root.position; if (dt) { marks.update(c); world.smoke.update(c, dt); turnEngine(engine, c, k.gas, dt); flames[kind].update(dt); voice?.update(engine, c, k); }
    if (state === 'menu') { const a = 0.75 + sin(time * 0.13) * 0.65, r = 6.6; /* swings to and fro, with the sunset behind the car */ camera.position.set(at.x + sin(a) * r, at.y + 1.5, at.z + cos(a) * r); aim.set(at.x - cos(a) * 1.5, at.y + 1.15, at.z + sin(a) * 1.5); camera.lookAt(aim); spot.copy(at); }
    else if (dt) { chase.update(c, at, dt, k.gas > 0 && engine.rpm >= ENGINE[kind].red * 0.985); const p = camera.position, low = world.height(p.x, p.z) + 0.7 - p.y; lift += (max(0, low) - lift) * (1 - exp(-dt * 12)); // never into the hill
      if (lift > 0.01) { camera.getWorldDirection(aim).multiplyScalar(9).add(p); p.y += max(lift, low); camera.lookAt(aim); } p.y += sin(time * 75) * 0.05 * c.hit * shake; spot.fromArray(road.point(min(road.length - 1, c.s + 30))); } /* shadows around the road ahead. Ahead of the nose it would swing in every bend, and each new shadow picture costs 8 ms */
    const drive = state !== 'menu'; hud.box.hidden = !drive || !menu.hidden && state === 'done'; race.hidden = !drive || !menu.hidden; news = banked || news; gauge += dt; if (!hud.box.hidden && (odd = !odd)) { hud.update(c, engine, k.gas, kind, score, news, gauge); news = gauge = 0; /* the gauges cost 2 ms to draw, every second picture is enough */ const e = hud.box.querySelector('.won'); if (why && !e.hidden && score.chain < 1) put(e, `${t(why)} -${whole(score.won)}`);
      const free = id === 'free'; put(clock, free ? `${(c.s / 1000).toFixed(1)} km` : stamp(run.time)); put(where, t(SECTIONS[max(0, sectionAt(c.s))][0])); bar.style.width = `${max(0, min(1, free ? c.s / 7700 : (c.s - run.from) / (run.to - run.from))) * 100}%`; }
    noteFor -= dt; const words = noteFor > 0 ? note : hint < HINTS.length && state === 'drive' ? t(HINTS[hint][0]) : ''; say.hidden = !words || state !== 'drive'; put(say, words);
    view.focus(spot); world.update(camera, dt); air.update(camera.position, state === 'menu' ? atan2(aim.x - camera.position.x, aim.z - camera.position.z) : c.h, 0, max(dt, 1e-4)); view.render(time);
  }
  home(); return { get state() { return state; }, get car() { return c; }, get run() { return run; }, get score() { return score; }, get result() { return result; }, get voice() { return voice; }, get ctx() { return ctx; }, frame, key, begin, home, roam, pause, place, pick: (k, r) => { show(k); id = r; } };
}
