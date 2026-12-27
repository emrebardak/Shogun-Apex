// Cuts the car sounds out of real recordings:  node tools/bake-car-sound.mjs <folder with the recordings>   (needs ffmpeg)
// The recordings are listed in assets/sound/CREDITS.md, named by their Freesound number: 183654.mp3 ...
// An engine loop at 5000 rpm is a piece of a full-throttle pull around 5000 rpm, bent to exactly 5000. The turns of the crankshaft
// are followed through the whole pull, so every loop starts at the same place of the engine's cycle and they blend without wobble.
import { execFileSync } from 'node:child_process'; import { writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
const { PI, sin, cos, abs, hypot, atan2, round, max, min, sqrt, floor } = Math, RATE = 32000, dir = process.argv[2], OUT = 'assets/sound'; if (!dir) throw Error('Which folder has the recordings?');
const load = (id, filter = 'anull') => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', join(dir, id + '.mp3'), '-af', filter, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const at = (d, p) => { const i = floor(p), f = p - i, a = d[i - 1] || 0, b = d[i] || 0, c = d[i + 1] || 0, e = d[i + 2] || 0; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))); };
const rms = d => sqrt(d.reduce((s, v) => s + v * v, 0) / d.length);
const strength = (d, mid, f, n) => { let a = 0, b = 0; for (let i = 0; i < n; i += 6) { const w = 0.5 - 0.5 * cos(2 * PI * i / n), x = (d[mid - (n >> 1) + i] || 0) * w; a += x * cos(2 * PI * f * i / RATE); b += x * sin(2 * PI * f * i / RATE); } return hypot(a, b); };
function biquad(d, type, f, q) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return d.map((x, i) => { const w = 2 * PI * min(0.45, (typeof f === 'function' ? f(i / RATE) : f) / RATE), s = sin(w) / (2 * q), c = cos(w), k = type === 'low' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === 'high' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [1, -2 * c, 1], y = (k[0] * x + k[1] * x1 + k[2] * x2 + 2 * c * y1 - (1 - s) * y2) / (1 + s); x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }); }

// Follows the turns per second from a known place, in both directions. orders: which multiples of the turning speed are loud in this engine
function follow(d, from, to, startAt, startHz, orders, known) { // known: places [s, turns per second] read from a picture, for noisy pieces
  const step = 0.04, n = round((to - from) / step), hz = new Float64Array(n + 1), s0 = round((startAt - from) / step);
  const dull = biquad(biquad(d, 'low', 1700, 0.6), 'low', 1700, 1.2); // so that every sixth sample is enough
  const look = (t, guess) => { let best = -1, f = guess; const win = round(RATE * 0.16); for (let k = -24; k <= 24; k++) { const g = guess * (1 + k * 0.0025); let s = 0; for (const o of orders) s += sqrt(strength(dull, round(t * RATE), g * o, win)); s *= 1 - abs(k) * 0.002; if (s > best) { best = s; f = g; } } return f; };
  const near = t => { let i = 0; while (i < known.length - 2 && known[i + 1][0] < t) i++; const [a, b] = [known[i], known[i + 1]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); };
  if (known) for (let i = 0; i <= n; i++) hz[i] = look(from + i * step, near(from + i * step)); else { hz[s0] = look(startAt, startHz); for (let i = s0 - 1; i >= 0; i--) hz[i] = look(from + i * step, i + 2 <= s0 ? min(1.04 * hz[i + 1], max(0.96 * hz[i + 1], 2 * hz[i + 1] - hz[i + 2])) : hz[i + 1]); for (let i = s0 + 1; i <= n; i++) hz[i] = look(from + i * step, i - 2 >= s0 ? min(1.06 * hz[i - 1], max(0.94 * hz[i - 1], 2 * hz[i - 1] - hz[i - 2])) : hz[i - 1]); }
  const soft = hz.map((_, i) => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) if (hz[i + k]) { const g = 4 - abs(k); s += hz[i + k] * g; w += g; } return s / w; });
  // turns since the start for every sample, then locked to the sound itself by listening to one loud order
  const a = round(from * RATE), m = round((to - from) * RATE), turn = new Float64Array(m); let p = 0; for (let i = 0; i < m; i++) { const q = min(n - 1e-9, i / RATE / step), j = floor(q); p += (soft[j] + (soft[j + 1] - soft[j]) * (q - j)) / RATE; turn[i] = p; }
  const o = orders[0], half = round(RATE * 0.05), re = new Float64Array(m + 1), im = new Float64Array(m + 1); for (let i = 0; i < m; i++) { const w = 2 * PI * o * turn[i]; re[i + 1] = re[i] + d[a + i] * cos(w); im[i + 1] = im[i] - d[a + i] * sin(w); }
  let last = 0, sum = 0; const lock = new Float64Array(m); for (let i = 0; i < m; i++) { const l = max(0, i - half), r = min(m, i + half), g = atan2(im[r] - im[l], re[r] - re[l]); let e = g - last; e -= 2 * PI * round(e / (2 * PI)); sum += i ? e : g; last = g; lock[i] = sum; } for (let i = 0; i < m; i++) turn[i] += lock[i] / (2 * PI * o);
  return { turn, a, hz: soft, from, step };
}
// A loop of whole engine cycles (two turns each) around the place where the engine turns at this speed
function loop(d, path, rpm, cycles, side) {
  const { turn, a, hz, from, step } = path, want = rpm / 60; let i = -1; for (let k = 1; k < hz.length; k++) if (side * (hz[k] - want) >= 0 && side * (hz[k - 1] - want) < 0) { i = k; if (side < 0) break; } if (i < 0) throw Error('no ' + rpm);
  const mid = turn[min(turn.length - 1, round(i * step * RATE))], blend = max(2, round(cycles / 4)), first = floor((mid - cycles - blend) / 2), n = round(cycles * 120 / rpm * RATE), b = round(blend * 120 / rpm * RATE), raw = new Float32Array(n + b);
  if (first * 2 < turn[0] || (first + cycles + blend) * 2 > turn.at(-1)) throw Error('too close to the end: ' + rpm);
  let k = 0; for (let j = 0; j < n + b; j++) { const p = (first + j / n * cycles) * 2; while (turn[k + 1] < p) k++; raw[j] = at(d, a + k + (p - turn[k]) / (turn[k + 1] - turn[k])); }
  const l = raw.slice(0, n); for (let j = 0; j < b; j++) { const x = j / b; l[j] = raw[j] * x ** 0.7 + raw[n + j] * (1 - x) ** 0.7; } return { rpm, cycles, data: l, drift: hz[min(hz.length - 1, i + 5)] / hz[max(0, i - 5)] };
}
// A long loop from a short piece: grains of whole engine cycles are taken from random places around these revs and laid over each other in step, so nothing repeats quickly
let seed = 5; const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function weave(d, path, rpm, side = 1, seconds = 1, reach = 0.12, grain = 4) {
  const { turn, a, hz, from, step } = path, want = rpm / 60; let i = -1; for (let k = 1; k < hz.length; k++) if (side * (hz[k] - want) >= 0 && side * (hz[k - 1] - want) < 0) { i = k; break; } if (i < 0) i = hz.reduce((b, h, k) => abs(h - want) < abs(hz[b] - want) ? k : b, 0); if (abs(hz[i] / want - 1) > 0.05) throw Error('no ' + rpm);
  let lo = i, hi = i; while (lo > 0 && abs(hz[lo - 1] / want - 1) < reach) lo--; while (hi < hz.length - 1 && abs(hz[hi + 1] / want - 1) < reach) hi++; const t = k => turn[min(turn.length - 1, round(k * step * RATE))], one = 120 / rpm * RATE, over = grain / 2, first = Math.ceil(t(lo) / 2), last = floor(t(hi) / 2) - grain - over; if (last - first < 2) throw Error('too little sound around ' + rpm);
  const pieces = max(4, round(seconds * RATE / one / grain)), cycles = pieces * grain, n = round(cycles * one), out = new Float32Array(n); let was = -9;
  for (let g = 0; g < pieces; g++) {
    let c; do c = first + floor(chance() * (last - first + 1)); while (abs(c - was) < min(2, (last - first) / 3)); was = c;
    const m = round((grain + over) * one), x = new Float32Array(m), at0 = round(g * grain * one); let lo2 = 0, hi2 = turn.length - 1; while (hi2 - lo2 > 1) { const q = (lo2 + hi2) >> 1; if (turn[q] < c * 2) lo2 = q; else hi2 = q; } let k = lo2;
    for (let j = 0; j < m; j++) { const p = (c + j / one) * 2; while (turn[k + 1] < p) k++; x[j] = at(d, a + k + (p - turn[k]) / (turn[k + 1] - turn[k])); }
    const loud = 0.2 / rms(x), b = over * one; for (let j = 0; j < m; j++) { const w = j < b ? (j / b) ** 0.7 : j > grain * one ? max(0, 1 - (j - grain * one) / b) ** 0.7 : 1; out[(at0 + j) % n] += x[j] * loud * w; }
  }
  return even({ rpm, cycles, data: out, drift: hz[hi] / hz[lo] }, 0.2);
}
const even = (l, level) => { const k = level / rms(l.data); let top = 0; l.data = l.data.map(v => { v *= k; const s = abs(v) > 0.7 ? (v > 0 ? 1 : -1) * (0.7 + 0.29 * Math.tanh((abs(v) - 0.7) / 0.29)) : v; top = max(top, abs(s)); return s; }); return l; };
const cut = (d, from, len, fade = 0.02, before = 0.004) => { const x = d.slice(round((from - before) * RATE), round((from + len) * RATE)), f = round(fade * RATE), h = round(before * RATE); return x.map((v, i) => v * min(1, i / h, (x.length - i) / f)); };
const seam = (d, from, len, blend) => { const n = round(len * RATE), b = round(blend * RATE), a = round(from * RATE); return d.slice(a, a + n).map((v, i) => i < b ? v * sqrt(i / b) + d[a + n + i] * sqrt(1 - i / b) : v); };
const peak = (d, to) => { const t = d.reduce((m, v) => max(m, abs(v)), 0); return d.map(v => v * to / t); };

function save(name, parts) { const n = parts.reduce((s, p) => s + p.length, 0), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); let i = 44; for (const p of parts) for (const v of p) { b.writeInt16LE(round(max(-1, min(1, v)) * 32767), i); i += 2; } writeFileSync(`${OUT}/${name}.wav`, b); console.log(name, (b.length / 1024 | 0) + ' KB'); }
mkdirSync(OUT, { recursive: true }); const book = { rate: RATE };
function engine(name, on, off) { let from = 0; const list = ls => ls.map(l => { const r = { rpm: l.rpm, cycles: l.cycles, from, length: l.data.length }; from += l.data.length; return r; }); book[name] = { on: list(on), off: list(off) }; save(name, [...on, ...off].map(l => l.data)); console.log('  on', on.map(l => `${l.rpm} (${l.data.length / RATE * 1000 | 0} ms, speed changes ${((l.drift - 1) * 100).toFixed(0)}%)`).join(', '), '\n  off', off.map(l => `${l.rpm} (${l.data.length / RATE * 1000 | 0} ms)`).join(', ')); }
const show = (name, p) => console.log(name, 'rpm every second:', Array.from({ length: Math.ceil(p.hz.length * p.step) }, (_, s) => round(p.hz[min(p.hz.length - 1, round(s / p.step))] * 60)).join(' '));

// The idle of both cars: Subaru, standing
const sub = biquad(load('369797'), 'high', 25, 0.7), rest = follow(sub, 7, 11.4, 9, 15.5, [4, 2, 6, 8]); show('idle', rest); const calm = rest.hz[50] * 60, idle = () => { const s = { ...loop(sub, { ...rest, hz: rest.hz.map((h, i) => i < 50 ? h * 0.5 : h) }, round(calm / 10) * 10 - 10, 10, 1) }; return even(s, 0.2); };
{ // Suzume 1600: a GT86 on a rolling road
  const d = biquad(load('183654'), 'high', 40, 0.7), up = follow(d, 5, 23.5, 22, 119, [2, 4, 5, 6, 7, 3]), down = follow(d, 23.55, 25.9, 0, 0, [3, 2], [[23.55, 122], [24, 103], [24.4, 90], [24.9, 76.5], [25.3, 65], [25.7, 58], [26, 54]]); show('ae86 up', up); show('ae86 down', down);
  engine('ae86', [idle(), ...[[2900, 24], [3400, 28], [4000, 32], [4600, 36], [5200, 40], [5800, 44], [6400, 48], [7000, 48]].map(([r, n]) => even(loop(d, up, r, n, 1), 0.2))], [idle(), ...[[4000, 10], [4800, 12], [5600, 12], [6500, 10]].map(([r, n]) => even(loop(d, down, r, n, -1), 0.2))]);
}
{ // Raijin GT: a turbo Supra on a rolling road. The whistle of its turbo is taken out here and kept on its own
  const raw = load('496171'), line = [[19, 2300], [19.7, 2700], [20.3, 3500], [21, 4300], [21.7, 5400], [22.2, 6500], [22.6, 7900], [22.9, 9400], [23.2, 9900], [23.7, 10400], [24.3, 10650], [25.3, 10700]], whistle = t => { let i = 0; while (i < line.length - 2 && line[i + 1][0] < t) i++; const [a, b] = [line[i], line[i + 1]]; return max(2300, min(10700, a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]))); };
  let d = biquad(raw, 'high', 40, 0.7); for (const q of [2.5, 4, 6]) d = biquad(d, 'notch', whistle, q); d = biquad(d, 'low', 9000, 0.7);
  const low = follow(d, 2.4, 4.2, 4, 69, [3, 6, 9]), up = follow(d, 11.8, 25.3, 16, 57, [3, 6, 9, 12]), down = follow(d, 25.5, 28.8, 25.6, 135, [3, 6, 1.5]); show('r34 low', low); show('r34 up', up); show('r34 down', down);
  engine('r34', [idle(), even(loop(d, low, 2700, 8, 1), 0.2), ...[[3400, 28], [4000, 32], [4600, 32], [5200, 36], [5800, 32], [6400, 32], [7000, 36], [7600, 40], [7900, 20]].map(([r, n]) => even(loop(d, up, r, n, 1), 0.2))], [idle(), ...[[2700, 8], [3700, 8], [4900, 10], [6200, 10], [7400, 8]].map(([r, n]) => even(loop(d, down, r, n, -1), 0.2))]);
  book.whistle = { hz: 10650 }; book.parts = { whistle: [peak(seam(biquad(biquad(raw, 'high', 9300, 1.2), 'high', 9300, 1.2), 24.25, 0.7, 0.15), 0.5)] };
}
const set = (d, path, side, list) => list.map(([r, n]) => even(loop(d, path, r, n, side), 0.2)), ground = (rest, k = 25) => { const calm = round(rest.hz[k] * 6) * 10 - 10; return { ...rest, hz: rest.hz.map((_, i) => i < k ? 0 : 1e3), calm }; };
const crisp = (d, k) => { const h = biquad(d, 'high', 650, 0.6), l = biquad(d, 'low', 170, 0.6); return d.map((v, i) => v + k * h[i] - 0.45 * l[i]); }, hill = crisp(biquad(load('814880'), 'high', 45, 0.7), 3.2), soft = (l, f) => { l.data = biquad(biquad([...l.data, ...l.data], 'low', f, 0.7), 'low', f, 0.7).slice(l.data.length); return even(l, 0.13); }; // a hillclimb race, the microphone at the start line. crisp: brings back the bite that is lost over the distance
{ // Kitsune 200: a race car (type not named, sounds like a four), from the start line to the first gear change
  const d = biquad(load('141240'), 'high', 40, 0.7), still = ground(follow(d, 0.4, 3.2, 1.5, 13.5, [2, 4, 6]), 35), up = follow(hill, 91.3, 93.5, 92.4, 73.5, [2, 4, 6]), idle = () => even(loop(d, still, still.calm, 8, 1), 0.2); show('s14 up', up);
  engine('s14', [idle(), ...[2700, 3100, 3500, 3900, 4500, 5200, 5900, 6500, 7000].map(r => weave(hill, up, r, 1, 1, 0.12, r < 3300 ? 2 : 4))], [idle(), ...[[2800, 700], [3700, 800], [5000, 900], [6600, 1000]].map(([r, f]) => soft(weave(hill, up, r, 1, 1, 0.12, r < 3300 ? 2 : 4), f))]);
}
{ // Hotaru R: up to 5000 a race car from the same start line (rotaries ran there, but which car is which is not named), and the same one played faster, and up to the limiter more and more of another one from inside. Both count as two rotors here. Idle: a car standing, made uneven like a tuned rotary
  const race = biquad(load('100791'), 'high', 60, 0.7), sit = biquad(load('592413'), 'high', 25, 0.7), still = ground(follow(sit, 15.3, 17.1, 16.2, 12.6, [2, 4]), 22), blip = follow(hill, 82.4, 84.15, 83.5, 56, [2, 4, 6]), run = follow(hill, 85.5, 86.45, 86, 70.5, [2, 4, 6]), lift = follow(hill, 84.2, 85.6, 85, 63, [2, 4, 6]), top = follow(race, 13, 15.9, 14.2, 170, [2, 4]); show('rx7 blip', blip); show('rx7 run', run); show('rx7 top', top);
  const idle = () => { const l = loop(sit, still, still.calm, 6, 1), n = l.data.length; l.data = l.data.map((v, i) => v * (0.7 + 0.3 * cos(2 * PI * 3 * i / n))); return even(l, 0.2); };
  engine('rx7', [idle(), weave(hill, blip, 3350), weave(hill, run, 3900), weave(hill, run, 4300), weave(hill, run, 4700), { ...weave(hill, run, 4750), rpm: 6300 }, { ...weave(race, top, 10100), rpm: 8900 }], [idle(), weave(hill, lift, 3750, -1), weave(hill, lift, 4200, -1), weave(hill, lift, 4650, -1), { ...soft(weave(hill, run, 4700), 700), rpm: 7000 }]);
}
{ // Tsubame BX: the real engine of this car with a supercharger, on a rolling road. Idle: an Impreza with an open exhaust
  const d = biquad(load('191194'), 'high', 40, 0.7), sit = biquad(load('273334'), 'high', 20, 0.7), still = ground(follow(sit, 1, 5.6, 3, 12, [4, 2, 6, 8]), 50), up = follow(d, 23.7, 35.2, 0, 0, [2, 4, 3, 5], [[23.7, 45.5], [35.2, 123]]), down = follow(d, 36, 39.2, 0, 0, [2, 3], [[36, 103], [36.6, 82], [37.3, 66], [38.3, 47], [39.2, 30]]); show('brz up', up); show('brz down', down);
  engine('brz', [even(loop(sit, still, still.calm, 10, 1), 0.2), ...set(d, up, 1, [[3200, 20], [3700, 28], [4200, 32], [4700, 36], [5300, 40], [5900, 44], [6400, 48], [6900, 24]])], [even(loop(sit, still, still.calm, 10, 1), 0.2), ...set(d, down, -1, [[2400, 6], [3400, 8], [4400, 10], [5400, 10]])]);
}
{ // Bangs: an Audi R8 with a microphone behind it, and a tuned car passing. Blow-off: a car with a turbo. Tyres: a big car in hard corners
  const r8 = load('457733', 'pan=mono|c0=c1'), polo = load('873008'), blow = load('659544'), tyre = load('71739');
  const hits = [61.82, 72.02, 3.02, 68.26, 75.75, 66.35, 66.54, 60.17, 79.57, 5.99].map(t => { const a = round((t - 0.03) * RATE); let i = a, top = 0; for (let k = a; k < a + RATE * 0.06; k++) if (abs(r8[k]) > top) { top = abs(r8[k]); i = k; } return peak(biquad(cut(r8, i / RATE - 0.006, 0.16, 0.12), 'high', 60, 0.7), 0.95); }); hits.push(peak(biquad(cut(polo, 5.2, 0.4, 0.3), 'high', 60, 0.7), 0.95), peak(biquad(cut(polo, 4.29, 0.25, 0.2), 'high', 60, 0.7), 0.95));
  const stu = peak(cut(biquad(biquad(blow, 'high', 2300, 0.8), 'high', 2300, 0.8), 0.93, 0.62, 0.25), 0.9), t = seam(biquad(biquad(tyre, 'high', 500, 0.7), 'low', 6000, 0.7), 4.6, 8, 0.4); book.parts.bangs = hits; book.parts.flutter = [stu]; const loud = rms(t); book.parts.squeal = [t.map(v => v * 0.2 / loud)];
}
let from = 0; const all = Object.entries(book.parts); for (const [k, list] of all) book.parts[k] = list.map(d => { const r = { from, length: d.length }; from += d.length; return r; }); save('extras', all.flatMap(([, l]) => l)); writeFileSync(`${OUT}/sound.json`, JSON.stringify(book));
