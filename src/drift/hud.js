// What the driver reads: revs, gear, speed and boost at the bottom right, the drift angle at the bottom. The points at the top are points-hud.js.
// The gauges are drawn small, brought to a few fixed colours and shown larger (--size), so they are pixel art like the game
import { CARS } from './engine-voice.js'; import { voiceOf } from './power.js';
import { tuned } from './drift.js';
import { touch } from '../ui/touch.js';
const { PI, sin, cos, min, max, abs, round } = Math, RAD = PI / 180, INK = '#1b1424', PLUM = '#43335c', LILAC = '#8f7bab', CREAM = '#ffeccb', SUN = '#ff9a4a', WINE = '#7a2338', HOT = '#ff4238';
const BAR = 1.2; // the boost of the strongest car

const CSS = `#hud { position: fixed; inset: 0; container-type: inline-size; pointer-events: none; font: 24px/1 Jersey, monospace; color: ${CREAM}; text-shadow: 3px 3px 0 ${INK}; } #hud > * { --size: 0.8; zoom: var(--size); } #hud canvas { position: absolute; inset: auto; image-rendering: pixelated; filter: drop-shadow(4px 4px 0 #0006); }
#hud .dial { right: 20px; bottom: 16px; } #hud .angle { right: max(444px, 50vw / var(--size) - 140px); bottom: 16px; }
#hud.race .angle { display: none; } @container (max-width: 600px) { #hud > * { --size: 0.65; } }`;

// A small canvas whose every pixel gets the nearest colour of the list. The ink behind the numbers stays a little see-through
const RGB = [INK, PLUM, LILAC, CREAM, SUN, WINE, HOT].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), known = new Map();
const nearest = p => { let q = known.get(p); if (q === undefined) { const [r, g, b] = [p & 255, p >> 8 & 255, p >> 16 & 255], far = RGB.map(c => (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2), i = far.indexOf(min(...far)), [x, y, z] = RGB[i]; q = p >>> 24 < 128 ? 0 : ((i ? 255 : 225) << 24 | z << 16 | y << 8 | x) >>> 0; known.set(p, q); } return q; };
export function small(name, w, h) {
  const el = document.createElement('canvas'), g = el.getContext('2d', { willReadFrequently: true }); el.className = name; el.width = w; el.height = h; el.style.width = w * 2 + 'px'; el.style.height = h * 2 + 'px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const arc = (x, y, r, a, b, wide, color) => { g.strokeStyle = color; g.lineWidth = wide; g.beginPath(); g.arc(x, y, r, a, max(a, b)); g.stroke(); }, ray = (x, y, a, from, to, wide, color) => { g.strokeStyle = color; g.lineWidth = wide; g.beginPath(); g.moveTo(x + cos(a) * from, y + sin(a) * from); g.lineTo(x + cos(a) * to, y + sin(a) * to); g.stroke(); };
  const disc = (x, y, r) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); }, text = (s, x, y, size, color) => { g.font = `${size}px Jersey`; g.fillStyle = color; g.fillText(s, x, y); };
  return { el, arc, ray, disc, text, clear() { g.clearRect(0, 0, w, h); }, show() { if (touch.on) return; /* reading a picture back can make a phone wait for its graphics chip, and at that size nobody sees the difference */ const d = g.getImageData(0, 0, w, h), p = new Uint32Array(d.data.buffer); let was = 0, is = 0; /* its neighbour is nearly always the same: that saves most of the searching */ for (let i = 0; i < p.length; i++) if (p[i]) { if (p[i] !== was) is = nearest(was = p[i]); p[i] = is; } g.putImageData(d, 0, 0); } };
}

const FROM = 135 * RAD, WIDE = 270 * RAD, turn = q => FROM + WIDE * max(0, min(1, q)); // both clocks go from the lower left to the lower right
function drawDial(d, { rpm, gear, kmh, boost, turbo, hot, red }) {
  const TOP = Math.ceil(red / 1000 + 0.1) * 1000, WARN = red - 600, x = 134, y = 72, X = 32, Y = 112; d.clear(); d.disc(x, y, 71);
  d.arc(x, y, 65, FROM, turn(WARN / TOP), 7, PLUM); d.arc(x, y, 65, turn(WARN / TOP), turn(1), 7, WINE); d.arc(x, y, 65, FROM, turn(min(rpm, WARN) / TOP), 7, SUN); d.arc(x, y, 65, turn(WARN / TOP), turn(rpm / TOP), 7, HOT);
  for (let i = 0; i * 1000 <= TOP; i++) { const a = turn(i * 1000 / TOP), c = i * 1000 >= WARN ? HOT : CREAM; d.ray(x, y, a, 57, 69, 2, c); d.text(i, x + cos(a) * 49, y + sin(a) * 49 + 1, 20, c); }
  d.ray(x, y, turn(rpm / TOP), 36, 68, 3, CREAM); d.text(gear, x, y - 9, 50, hot ? HOT : SUN); d.text(kmh, x, y + 27, 30, CREAM); d.text('km/h', x, y + 48, 20, LILAC);
  if (turbo) { d.disc(X, Y, 31); d.arc(X, Y, 26, FROM, turn(1), 5, PLUM); d.arc(X, Y, 26, FROM, turn(boost / BAR), 5, SUN); d.ray(X, Y, turn(boost / BAR), 14, 28, 2, CREAM); d.text(boost.toFixed(1), X, Y - 1, 20, CREAM); d.text('bar', X, Y + 18, 20, LILAC); } d.show();
}
function drawAngle(d, deg, on, hot, top) { // deg: nose left is positive, and goes to the left here. hot: about to spin
  const x = 70, y = 150, r = 132, most = max(top, 1), at = v => -PI / 2 - v / most * 24 * RAD, a = at(max(-most, min(most, deg))), mid = at(0); d.clear(); d.arc(x, y, r, at(most) - 0.03, at(-most) + 0.03, 15, INK); d.disc(x, 43, 18); d.arc(x, y, r, min(a, mid), max(a, mid), 9, hot ? HOT : SUN);
  for (let v = -50; v <= 50; v += 10) if (abs(v) <= most) d.ray(x, y, at(v), v ? r - 3 : r - 7, v ? r + 3 : r + 7, v ? 1.5 : 2, v ? LILAC : CREAM); d.ray(x, y, a, r - 7, r + 7, 3, CREAM); d.text(`${round(abs(deg))}°`, x + 2, 44, 30, hot ? HOT : on ? SUN : LILAC); d.show();
}

export function makeHud(page = document.body) {
  const box = document.createElement('div'), style = document.createElement('style'), dial = small('dial', 206, 145), angle = small('angle', 140, 62); style.textContent = CSS; box.id = 'hud'; box.append(style, angle.el, dial.el); page.append(box);
  return { box, update(c, e, gas, kind) { // the car, its engine, the gas key and which car it is
    const deg = c.b / RAD, T = tuned(kind, c.snow, false, c.parts), car = CARS[voiceOf(kind, c.parts)], red = car.red; drawDial(dial, { red, rpm: e.rpm, gear: c.gear < 0 ? 'R' : e.gear + 1, kmh: round(abs(c.v) * 3.6), turbo: car.boost > 0.2, /* less is only a hiss in the sound */ boost: e.boost * car.boost * BAR, hot: gas > 0 && e.rpm >= red * 0.985 }); drawAngle(angle, abs(deg) < 1 ? 0 : deg, abs(deg) >= 10, !!c.spun || c.over > 0.3 * T.spin, T.max); } };
}
