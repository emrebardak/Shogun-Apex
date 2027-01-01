// What the engine does while the car drives, and the link to the sound thread (engine-voice.js)
import { CARS, blowing } from './engine-voice.js'; import { gearsOf, wheelKmh } from './drift.js'; import { voiceOf } from './power.js';
const { min, max, abs, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), IDLE = 900;
export const LOUD = { volume: 50, engine: 100, turbo: 135, bangs: 135, tyres: 50 }; // percent, for the sliders


export const newEngine = () => ({ gear: 0, rpm: IDLE, cut: 0, boost: 0 }) // boost: 0 to 1, for the gauge;
export function turnEngine(e, c, gas, dt) {
  // In a drift the wheels spin faster than the road: a big angle sits on the limiter
  const car = CARS[voiceOf(c.kind, c.parts)], RED = car.red, tops = gearsOf(c), calm = car.idle ?? IDLE, kmh = wheelKmh(c, gas), at = g => kmh / tops[g] * RED, hold = c.mix > 0.5; e.cut = max(0, e.cut - dt); // in a drift the driver stays in the low gear
  if (c.manual) { if (e.gear !== c.cog) { e.gear = c.cog; e.cut = 0.12; } } else if (!e.cut) { if (at(e.gear) > RED * (hold ? 1.2 : 0.97) && e.gear < tops.length - 1) { e.gear++; e.cut = 0.14; } else if (e.gear && at(e.gear - 1) < RED * (hold ? 1.02 : 0.7)) { e.gear--; e.cut = 0.1; } }
  const free = c.free && gas, least = gas && c.gear > 0 && e.gear === 0 ? min(3200, RED / 2) : calm, want = free ? RED : clamp(at(e.gear), least, RED); // the clutch slips when it starts
  e.rpm += (want - e.rpm) * (1 - exp(-dt * (car.eager ?? 1) * (free ? 6 : c.free ? 3 : want > e.rpm ? 16 : 11)));
  const blow = (e.cut ? 0.4 : 1) * gas * blowing(car, e.rpm); e.boost += (blow - e.boost) * (1 - exp(-dt / (blow > e.boost ? car.lag : car.fall ?? 0.12))); return e; // the same turbo as in engine-voice.js, which runs in the sound thread
}
// What the sound thread has to know, from the car and the keys
export function heard(e, c, k) { const v = abs(c.v), rub = max(c.slip, k.hand && v > 2 ? v * 0.45 : 0); return { rpm: e.rpm, gas: e.cut ? 0.4 * k.gas : k.gas, slip: c.snow ? 0 : clamp((rub - 2.5) / 9, 0, 1) }; } // tyres do not squeal on snow

const wav = b => Float32Array.from(new Int16Array(b, 44), v => v / 32768); // the files are plain 16-bit, as tools/bake-car-sound.mjs writes them
// kind: a car or an engine, see voiceOf
export async function makeSound(ctx, kind, onBang = () => {}) { // onBang(loud): the moment a bang is heard, for the flames
  const here = f => new URL('../../assets/sound/' + f, import.meta.url), get = async f => { const r = await fetch(here(f)); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const load = f => get(f + '.wav').then(r => r.arrayBuffer()).then(wav), [cars, engines, extras, first] = await Promise.all([get('sound.json').then(r => r.json()), get('engines.json').then(r => r.json()), load('extras'), load(kind)]), book = { ...engines, ...cars }; // the other engines are fetched when their car is chosen
  await ctx.audioWorklet.addModule(new URL('./engine-voice.js', import.meta.url)); const node = new AudioWorkletNode(ctx, 'car', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { book, sounds: { extras, [kind]: first }, kind } }); node.connect(ctx.destination); node.port.onmessage = ({ data }) => onBang(data.bang);
  const have = new Set([kind]); let want = kind, told = '';
  return { node, async car(kind) { want = kind; const sound = have.has(kind) ? undefined : await load(kind); have.add(kind); if (want === kind) node.port.postMessage({ kind, sound }); else have.delete(kind); }, update(e, c, k) { const now = heard(e, c, k); for (const n in now) { const p = node.parameters.get(n); if (p && p.value !== now[n]) p.value = now[n]; } const said = Object.values(LOUD).join(); if (said !== told) node.port.postMessage({ mix: { all: (LOUD.volume / 100) ** 2 * 1.6, engine: LOUD.engine / 100, turbo: LOUD.turbo / 100, bangs: LOUD.bangs / 100, tyres: LOUD.tyres / 100 } }); told = said; } };
}
