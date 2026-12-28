// Playing with fingers. The buttons press the same keys as a keyboard, so driving, menu and free camera need to know nothing about them.
import { t } from './lang.js';
const w = s => s, REACH = 10, STEER = ['KeyA', 'KeyD'], FEET = ['Space', 'KeyS', 'KeyW'], TAPS = { KeyR: w('Road'), KeyC: w('Camera'), Escape: 'II' }; // REACH: px around a pedal that still count. Two neighbours overlap, so one thumb can press both

// Which keys the fingers hold. fingers: [{ x, y, steer }], steer: it came down on the arrows. box: key -> { left, right, top, bottom }
// A finger keeps its job when it slides off: the arrows only ask on which side it is, the pedals take the nearest one
export function held(fingers, box) {
  const keys = new Set(), far = (b, f) => Math.hypot(Math.max(b.left - f.x, 0, f.x - b.right), Math.max(b.top - f.y, 0, f.y - b.bottom));
  for (const f of fingers) { if (f.steer) { keys.add(f.x < box.KeyA.right ? 'KeyA' : 'KeyD'); continue; } const all = FEET.map(k => [k, far(box[k], f)]), near = Math.min(...all.map(a => a[1])); for (const [k, d] of all) if (d <= Math.max(near, REACH)) keys.add(k); }
  return keys;
}

// Texts that speak of keys, and what they say to fingers
const FINGER = { 'Hold W to drive': w('Hold Gas to drive'), 'In a corner hold A or D together with W: the car starts to drift': w('In a corner hold an arrow together with Gas: the car starts to drift'), 'Keep W held. A and D change the angle': w('Keep Gas held. The arrows change the angle'), 'Space, the handbrake, starts a drift faster. Drift close to the rail for more points': w('The handbrake starts a drift faster. Drift close to the rail for more points'), 'Press R to get back on the road': w('Tap Road to get back on the road'), 'Changes stay on this computer': w('Changes stay on this phone'), 'Space pause, A D 5 seconds, S slow motion, C camera, V look back, H hide this, Esc back': w('Tap the picture to hide or show this') };

const CSS = `#touch, #sideways { display: none; } body.touch { --l: max(14px, env(safe-area-inset-left, 0px)); --r: max(14px, env(safe-area-inset-right, 0px)); --b: max(12px, env(safe-area-inset-bottom, 0px)); font-size: 19px; }
body.touch[data-state=drive] #touch, body.touch[data-state=look] #touch { display: block; } #touch, #touch * { touch-action: none; -webkit-touch-callout: none; } #touch > div { position: fixed; }
#touch i, #touch button { display: grid; place-items: center; font-style: normal; background: #1b1424a6; box-shadow: inset 0 0 0 3px #8f7bab99; color: var(--cream); text-shadow: 2px 2px 0 var(--ink); padding: 0; } #touch .on { background: #ff9a4acc; box-shadow: inset 0 0 0 3px var(--cream); }
#touch .steer { left: var(--l); bottom: var(--b); display: flex; } #touch .steer i { width: 96px; height: 112px; } #touch .steer i::after { content: ''; width: 34px; height: 40px; background: var(--cream); clip-path: polygon(100% 0, 100% 100%, 0 50%); } #touch .steer i + i::after { transform: scaleX(-1); }
#touch .feet { right: var(--r); bottom: var(--b); display: grid; grid-template: 58px 112px / 84px 96px; gap: 10px; font-size: 22px; } #touch .feet i:first-child { grid-column: 1 / 3; }
#touch .taps { right: var(--r); top: 10px; display: flex; gap: 8px; } #touch .taps button { min-width: 48px; height: 44px; padding: 0 10px; } [data-state=look] #touch .taps button:not(:last-child) { display: none; }
body.touch #hud .sum { --size: 0.6; top: 106px; right: calc(var(--r) / 0.6); } body.touch #hud .dial { --size: 0.4; bottom: 14px; right: calc(125vw - 351px); } body.touch #hud .angle { --size: 0.4; bottom: 14px; right: calc(125vw + 71px); } body.touch #hud .drift { --size: 0.55; top: 14px; right: calc(50vw / 0.55); transform: translateX(50%); } body.touch #hud .map { --size: 0.4; left: calc(var(--l) / 0.4) !important; top: 225px; bottom: auto !important; }
body.touch #race { left: var(--l); top: 10px; width: 176px; padding: 6px 10px 9px; } body.touch #race b { font-size: 30px; } body.touch #race em { font-size: 22px; top: 10px; right: 10px; } body.touch #race div { height: 6px; margin-top: 5px; } body.touch #say { top: 84px; font-size: 20px; max-width: 46vw; padding: 6px 12px; }
body.touch #menu { left: var(--l); top: 10px; width: min(520px, calc(100vw - var(--l) - var(--r))); max-height: calc(100dvh - 20px); } body.touch h1 { font-size: 44px; } body.touch .box button:not(.paint) { min-height: 38px; padding: 5px 12px 6px; } body.touch .big { position: sticky; top: -12px; bottom: -12px; z-index: 1; margin: 8px -14px; padding: 7px 14px; background: #1b1424f2; } body.touch .big button { font-size: 25px; } body.touch .paint { width: 42px; height: 38px; } body.touch .paint.slim { width: 34px; } body.touch input[type=range] { height: 34px; } body.touch .row.knob b { width: 150px; } body.touch .pick { min-width: 130px; }
body.touch #panel { left: var(--l); top: 10px; width: min(330px, 46vw); font-size: 17px; max-height: calc(100dvh - 146px); overflow-y: auto; } body.touch #panel table { display: none; } body.touch #replay { bottom: var(--b); padding: 6px 12px; } body.touch #replay .row { margin: 4px 0; } body.touch #replay small { font-size: 16px; }
@media (orientation: landscape) { body.touch #menu.room { width: min(430px, 50vw); } } @media (max-width: 760px) { body.touch #hud .angle { display: none; } body.touch #hud .dial { right: calc(125vw - 206px); } }
@media (orientation: portrait) { body.touch #menu { top: auto; bottom: var(--b); max-height: 58dvh; } body.touch[data-state=drive] #sideways { display: grid; position: fixed; inset: 0; z-index: 5; place-content: center; text-align: center; background: #2a1d4ee6; font-size: 32px; padding: 30px; } }`;

export const touch = { on: false,
  say: s => t(touch.on && FINGER[s] || s),
  show(state) { if (document.body.dataset.state !== state) document.body.dataset.state = state; }, // which buttons are there, see the CSS
  wide() { if (touch.on && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); }, // the whole screen, lying down. An iPhone does not allow it, there the player turns it
  tip: () => touch.on && !document.documentElement.requestFullscreen && !navigator.standalone ? t(w('Full screen on an iPhone: tap Share, then Add to Home Screen')) : '',
  start() { // a phone or tablet at once, a computer with a touch screen after the first touch
    const begin = () => { if (touch.on) return; touch.on = true; document.body.classList.add('touch'); build(); }; if (matchMedia('(pointer: coarse)').matches) begin(); else addEventListener('touchstart', begin, { once: true, passive: true }); } };

function build() {
  const el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; }, send = (type, code) => document.body.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true })); // from the page, like a real key: sent to the window itself, its listeners would run in another order
  const pad = { KeyA: el('i'), KeyD: el('i'), Space: el('i', {}, t(w('Handbrake'))), KeyS: el('i', {}, t(w('Brake'))), KeyW: el('i', {}, t(w('Gas'))) }, steer = el('div', { className: 'steer' }, ...STEER.map(k => pad[k])), feet = el('div', { className: 'feet' }, ...FEET.map(k => pad[k])); let was = new Set();
  let last = -1e4; const read = e => { if (e.cancelable) e.preventDefault(); const mine = [...e.touches].filter(q => steer.contains(q.target) || feet.contains(q.target)), now = mine.length ? held(mine.map(q => ({ x: q.clientX, y: q.clientY, steer: steer.contains(q.target) })), Object.fromEntries(Object.entries(pad).map(([k, p]) => [k, p.getBoundingClientRect()]))) : new Set(); // always all fingers anew, so no key can stay down
    for (const k of was) if (!now.has(k)) { send('keyup', k); pad[k].className = ''; } for (const k of now) if (!was.has(k)) { send('keydown', k); pad[k].className = 'on'; } was = now; };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) for (const p of [steer, feet]) p.addEventListener(n, read, { passive: false });
  const taps = el('div', { className: 'taps' }, ...Object.entries(TAPS).map(([k, name]) => { const b = el('button', { ariaLabel: k === 'Escape' ? t(w('Pause')) : t(name) }, t(name)), tap = e => { if (e.cancelable) e.preventDefault(); if (e.type === 'click' && e.timeStamp - last < 900) return; last = e.timeStamp; send('keydown', k); send('keyup', k); }; b.addEventListener('touchend', tap); b.onclick = tap; return b; })); // touchend: a click does not come while the other thumb is down, and it would also press the menu that opens under it. A busy browser sends both, then the click is left out
  document.head.append(el('style', { textContent: CSS })); document.body.append(el('div', { id: 'touch' }, steer, feet, taps), el('div', { id: 'sideways' }, t(w('Turn your phone sideways'))));
}
