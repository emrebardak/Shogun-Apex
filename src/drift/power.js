// Power parts: five kinds with three steps each, and engines. parts: { exhaust: 0 to 3, ..., engine: one of ENGINES or 0 } or null for an original car. Only numbers in here; the plan is docs/POWER-PLAN.md
// The owner drove them in the test world (tools/drift.html) and approved the numbers on 2026-12-30.
import { CAR } from './cars.js';
const w = s => s; // marks a text for the language test
export const KITS = { exhaust: w('Exhaust'), turbo: w('Turbo'), tyres: w('Tyres'), gearbox: w('Gearbox'), weight: w('Weight') }, STEPS = [w('None'), w('Street'), w('Sport'), w('Race')];
export const POWER = { // what the Race step gives. Street is a third of it, Sport two thirds
  exhaustPower: 12, // percent more power
  turboPower: 20,   // percent more power, but only while it blows
  turboLag: 0.7,    // s of gas until it blows fully
  tyreGrip: 12,     // percent tighter bends, also in a drift
  tyreAngle: 3,     // degrees less at the largest angle
  boxPull: 9,       // percent harder when pulling away
  boxShift: 60,     // percent shorter pause of a manual shift
  lightTurn: 12,    // percent quicker into the angle
  lightSpin: 15,    // percent less time until a spin
};
// Engines to buy, for every car. power: times the power of the car they go into. The sound has the same name in CARS of engine-voice.js and in assets/sound. An engine changes nothing else
export const ENGINES = {
  i4: { name: 'Hayate 20', what: w('Four cylinders, high revs'), power: 1.06, price: 1200 }, i6: { name: 'Ginga 32', what: w('Straight six'), power: 1.1, price: 2000 }, i6t: { name: 'Ryujin 30T', what: w('Straight six with a turbo'), power: 1.15, price: 3000 },
  i5t: { name: 'Arashi 25T', what: w('Five cylinders with a turbo'), power: 1.2, price: 4000 }, f6: { name: 'Tengu 40', what: w('Flat six, high revs'), power: 1.25, price: 6000 }, v10: { name: 'Suzaku 48', what: w('V10, high revs'), power: 1.3, price: 8000 },
};
const fitted = parts => !!parts?.engine && Object.hasOwn(ENGINES, parts.engine), swapped = parts => fitted(parts) ? ENGINES[parts.engine].power : 1; export const voiceOf = (kind, parts) => fitted(parts) ? parts.engine : kind; // voiceOf: whose sound it has
const part = (kind, parts, k) => parts && !(k === 'turbo' && CAR[kind].turbo === false) ? (parts[k] || 0) / 3 : 0;
export const gives = (kind, parts, k, n) => part(kind, parts, k) * POWER[n] / 100;
export const gain = (kind, parts) => swapped(parts) * (1 + gives(kind, parts, 'exhaust', 'exhaustPower')) * (1 + gives(kind, parts, 'turbo', 'turboPower')); // times the power of the original car
export const psOf = (kind, parts) => Math.round(CAR[kind].ps * gain(kind, parts)); // only for show
export const lagOf = (kind, parts) => Math.max(0.01, part(kind, parts, 'turbo') * POWER.turboLag);
export const withParts = (kind, parts) => { const f = CAR[kind].feel, more = (k, n) => 1 + gives(kind, parts, k, n); return parts ? { ...f, power: f.power * more('exhaust', 'exhaustPower') * swapped(parts), grip: f.grip * more('tyres', 'tyreGrip'), max: f.max - part(kind, parts, 'tyres') * POWER.tyreAngle, snap: f.snap * more('weight', 'lightTurn'), gain: f.gain * more('weight', 'lightTurn'), spin: f.spin * (2 - more('weight', 'lightSpin')) } : f; };
