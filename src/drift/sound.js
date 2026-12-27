// Engine and tyres, made by the computer: no files to load. ponytail: replace with the recordings in research/sound.md if it has to sound like a real car
const { min, max, abs, sin, cos, exp, random, sqrt, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));
const TOPS = [52, 88, 128, 175], RED = 7600, IDLE = 950, BASE = 3000; // km/h that each gear reaches at the red line; rpm the engine loop is made at

// Revs and gears from what the car does. In a drift the rear wheels spin, so the revs stay up
export const newEngine = () => ({ gear: 0, rpm: IDLE, cut: 0, load: 0 });
export function turnEngine(e, c, gas, dt) {
  const kmh = abs(c.v) * 3.6 * (1 + 0.2 * c.mix * gas), at = g => kmh / TOPS[g] * RED; e.cut = max(0, e.cut - dt);
  const hold = c.mix > 0.5; // in a drift the driver stays in the low gear
  if (!e.cut) { if (at(e.gear) > RED * (hold ? 1.15 : 0.97) && e.gear < TOPS.length - 1) { e.gear++; e.cut = 0.16; } else if (e.gear && at(e.gear - 1) < RED * (hold ? 0.95 : 0.72)) { e.gear--; e.cut = 0.1; } }
  const pull = c.gear > 0 && e.gear === 0 && gas ? 2600 : IDLE, want = clamp(at(e.gear), pull, RED); // the clutch slips when it starts
  e.rpm += (want - e.rpm) * (1 - exp(-dt * 14)); e.load += ((e.cut ? 0 : gas) - e.load) * (1 - exp(-dt * 12)); return e;
}

// 24 turns of the engine as a loop: one short bang for every cylinder that fires, each a little different
function engineLoop(ctx, cylinders) {
  const rate = ctx.sampleRate, fires = 12 * cylinders, gap = rate * 60 / BASE * 2 / cylinders, n = Math.round(gap * fires), buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0), own = Array.from({ length: cylinders }, () => 0.85 + random() * 0.3);
  for (let f = 0; f < fires; f++) { const start = f * gap, loud = own[f % cylinders] * (0.95 + random() * 0.1); let air = 0; for (let i = 0, first = Math.ceil(start), m = rate * 0.05; i < m; i++) { const t = (first + i - start) / rate; air += (random() * 2 - 1 - air) * 0.35; d[(first + i) % n] += loud * (exp(-t * 90) * sin(2 * PI * 95 * t) + 0.55 * exp(-t * 150) * sin(2 * PI * 210 * t) + 0.3 * exp(-t * 260) * sin(2 * PI * 520 * t) + 0.35 * exp(-t * 300) * air); } }
  return level(buf);
}
// Rubber: a rough tone that wanders, with its overtones and some hiss. Start and end are blended so it repeats without a click
function squealLoop(ctx) {
  const rate = ctx.sampleRate, n = rate * 3, fade = rate * 0.25 | 0, raw = new Float32Array(n + fade), buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0); let p = 0, drift = 0, air = 0, rough = 0;
  for (let i = 0; i < raw.length; i++) { drift += (random() - 0.5) * 0.02 - drift * 0.0004; rough += (random() * 2 - 1 - rough) * 0.02; air += (random() * 2 - 1 - air) * 0.5; p += 2 * PI * 820 * (1 + drift * 0.09) / rate; raw[i] = (0.6 + 2.2 * rough) * (sin(p) + 0.5 * sin(2 * p) + 0.28 * sin(3 * p)) + 0.35 * air; }
  for (let i = 0; i < n; i++) { const k = i < fade ? i / fade : 1; d[i] = raw[i] * sqrt(k) + (k < 1 ? raw[n + i] * sqrt(1 - k) : 0); } return level(buf);
}
function hiss(ctx) { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; return b; }
function level(buf) { const d = buf.getChannelData(0); let top = 0, mean = 0; for (const v of d) mean += v / d.length; for (let i = 0; i < d.length; i++) { d[i] -= mean; top = max(top, abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] *= 0.9 / top; return buf; }

export function makeSound(ctx, cylinders = 4) {
  const out = ctx.createGain(), press = ctx.createDynamicsCompressor(); out.gain.value = 0; out.connect(press).connect(ctx.destination);
  const voice = (buffer, ...chain) => { const src = ctx.createBufferSource(), vol = ctx.createGain(); src.buffer = buffer; src.loop = true; vol.gain.value = 0; [src, ...chain, vol, out].reduce((a, b) => a.connect(b)); src.start(); return { src, vol, chain }; };
  const filter = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const engine = voice(engineLoop(ctx, cylinders), filter('lowpass', 900)), tyres = voice(squealLoop(ctx), filter('bandpass', 1300, 0.5)), road = voice(hiss(ctx), filter('lowpass', 420)), e = newEngine(), soft = (param, v) => param.setTargetAtTime(v, ctx.currentTime, 0.04);
  return { engine: e, cylinders(n) { engine.src.stop(); engine.src.disconnect(); const s = ctx.createBufferSource(); s.buffer = engineLoop(ctx, n); s.loop = true; s.connect(engine.chain[0]); s.start(); engine.src = s; },
    volume(v) { soft(out.gain, v * v * 1.4); },
    update(c, k, dt) {
      turnEngine(e, c, k.gas, dt); const v = abs(c.v), locked = k.hand && v > 2 ? v * 0.45 : 0, s = clamp((max(c.slip, locked) - 2) / 9, 0, 1), q = e.rpm / RED;
      soft(engine.src.playbackRate, e.rpm / BASE); soft(engine.vol.gain, 0.22 + 0.2 * q + 0.3 * e.load); soft(engine.chain[0].frequency, 350 + 900 * q + 3600 * e.load * q);
      soft(tyres.vol.gain, 0.42 * s); soft(tyres.src.playbackRate, 1.12 - 0.25 * s + 0.004 * v); soft(road.vol.gain, 0.16 * min(1, v / 35)); soft(road.chain[0].frequency, 250 + 14 * v);
    } };
}
