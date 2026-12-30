// The replay: a tape of what the car did, and the bar to play it. The tape holds what is drawn and heard, not the keys, so a replay is always the same run.
import { t } from '../ui/lang.js'; import { touch } from '../ui/touch.js';
const { min, max, atan2, sin, cos } = Math, w = s => s;
const CAR = ['x', 'y', 'z', 'a', 'h', 'b', 'v', 'vx', 'vy', 'r', 'w', 'wheel', 'brake', 'push', 'slip', 'hit', 'touch', 's', 'd', 'turn', 'gear', 'spun', 'burn', 'grass', 'whirl'], ENGINE = ['rpm', 'boost', 'cut'], KEYS = ['gas', 'hand'];
const HEAD = 3, TURNS = new Set(['a', 'h', 'b']), HELD = new Set(['gear', 'spun', 'cut', 'gas', 'hand']), MOST = 15 * 60; // s: only a long free drive is longer, its beginning is forgotten

export function makeTape() {
  let list = [], clock = 0, cut = true, i = 0; const begin = () => list[0]?.[0] ?? 0;
  const put = (o, names, p, q, f, from) => { for (const [n, k] of names.entries()) { const a = p[from + n], b = q[from + n]; o[k] = HELD.has(k) ? a : a + (TURNS.has(k) ? atan2(sin(b - a), cos(b - a)) : b - a) * f; } return from + names.length; };
  return { get length() { return list.length ? list.at(-1)[0] - begin() : 0; }, next: dt => list.length ? clock - begin() + dt : 0, /* the moment the next picture will have */ clear() { list = []; clock = i = 0; cut = true; }, jump() { cut = true; }, // jump: the car was put somewhere else
    add(c, at, e, k, hard, dt) { // once per picture. at: where the car is drawn, hard: m/s of a hit just now
      if (!list.length && Math.abs(c.v) < 0.3) return; clock += dt; const all = { ...c, x: at.x, y: at.y, z: at.z, touch: c.touch || 0, grass: c.grass || 0 }; list.push(Float32Array.from([clock, hard, cut, ...CAR.map(n => all[n]), ...ENGINE.map(n => e[n]), ...KEYS.map(n => +k[n] || 0)])); cut = false;
      if (clock - begin() > MOST + 10) list.splice(0, list.findIndex(p => p[0] > clock - MOST)); },
    peak(nth = 0) { // the best moments for a picture, at least 4 s apart: a large angle at high speed, without a hit or a spin
      const I = Object.fromEntries(CAR.map((n, k) => [n, HEAD + k])), worth = p => p[I.touch] > 0 || p[I.spun] || p[I.grass] ? 0 : (Math.abs(p[I.b]) > 0.2 ? sin(min(1.05, Math.abs(p[I.b]))) : 0.05) * Math.abs(p[I.v]), found = []; // without any drift: where it was fastest
      while (found.length <= nth) { let best = null, most = -1; for (const p of list) { const v = worth(p); if (v > most && found.every(f => Math.abs(f - p[0]) > 4)) { most = v; best = p[0]; } } if (best === null) break; found.push(best); } return found.length ? found[nth % found.length] - begin() : 0; },
    at(time, c, e, k) { // sets the car, its engine and the keys to that moment. Returns what happened since the last call
      const s = time + begin(); let hard = 0, jump = false; while (i > 0 && list[i][0] > s) i--; while (i < list.length - 1 && list[i + 1][0] <= s) { i++; hard = max(hard, list[i][1]); jump ||= !!list[i][2]; }
      const p = list[i], q = list[i + 1] && !list[i + 1][2] ? list[i + 1] : p, f = q === p ? 0 : max(0, min(1, (s - p[0]) / (q[0] - p[0]))); put(k, KEYS, p, q, f, put(e, ENGINE, p, q, f, put(c, CAR, p, q, f, HEAD))); c.left = 0; return { hard, jump }; } };
}

// The camera that changes by itself
const SHOW = ['road', 'behind', 'road', 'hood', 'high', 'road', 'bumper'], EACH = 5.5;
export const director = time => SHOW[(time / EACH | 0) % SHOW.length];

const RATES = [1, 0.5, 0.25], stamp = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
export function makeBar(eyes, { seek, leave }) { // eyes: key and name of each camera. The game asks step() how much time goes by
  const el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; }, btn = (text, on, f) => el('button', { className: on ? 'on' : '', onclick() { f(); document.activeElement?.blur?.(); } }, text);
  const box = el('div', { id: 'replay', className: 'box', hidden: true }), line = el('input', { type: 'range', min: 0, step: 0.05 }), clock = el('output'), top = el('div', { className: 'row' }), low = el('div', { className: 'row' }), names = ['auto', ...Object.keys(eyes)]; let time = 0, end = 0, on = false, rate = 1, eye = 'auto';
  line.setAttribute('aria-label', t(w('Replay'))); line.oninput = () => jump(+line.value); line.onchange = () => line.blur(); document.body.append(box);
  const tick = () => { line.value = time; const s = `${stamp(time)} / ${stamp(end)}`; if (clock.textContent !== s) clock.textContent = s; }, jump = v => { time = max(0, min(end, v)); seek(time); tick(); };
  const draw = () => { top.replaceChildren(btn(t(on ? w('Pause') : w('Play')), true, play), line, clock, btn(t('Back'), false, leave)); low.replaceChildren(el('b', {}, t('Camera')), ...names.map(n => btn(t(n === 'auto' ? w('Auto') : eyes[n]), n === eye, () => look(n))), el('b', {}, t(w('Speed'))), ...RATES.map(r => btn(`${r}x`, r === rate, () => { rate = r; draw(); }))); };
  const play = () => { if (!on && time >= end) jump(0); on = !on; draw(); api.changed(); }, look = n => { eye = n; draw(); api.changed(); };
  box.append(top, low, el('small', {}, touch.say(w('Space pause, A D 5 seconds, S slow motion, C camera, V look back, H hide this, Esc back'))));
  const api = { box, changed() {}, get time() { return time; }, get on() { return on; }, get rate() { return rate; }, get eye() { return eye === 'auto' ? director(time) : eye; }, jump,
    open(length) { end = length; line.max = end; on = true; rate = 1; box.hidden = false; jump(0); draw(); }, close() { on = false; box.hidden = true; },
    step(dt) { const was = time; if (on) { time = min(end, time + dt * rate); if (time >= end) { on = false; draw(); api.changed(); } tick(); } return time - was; },
    key(k) { if (k === 'Space') play(); else if (k === 'KeyA' || k === 'ArrowLeft') jump(time - 5); else if (k === 'KeyD' || k === 'ArrowRight') jump(time + 5); else if (k === 'KeyS' || k === 'ArrowDown') { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; draw(); } else if (k === 'KeyC') look(names[(names.indexOf(eye) + 1) % names.length]); else if (k === 'KeyH') box.hidden = !box.hidden; else return false; return true; } };
  return api;
}
