// The drift, driven by a script that only has on/off keys like a keyboard. Run: node --test tests/drift.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { newDrift, runDrift, TUNE } from '../src/drift/drift.js';  import { newEngine, turnEngine } from '../src/drift/sound.js';

const DEG = 180 / Math.PI, OFF = { gas: 0, brake: 0, steer: 0, hand: false };
// Drives for some seconds. plan(t) gives the keys, see(car, t) looks at every picture
function drive(c, seconds, plan, see = () => {}, fps = 60) {
  for (let i = 0, n = Math.round(seconds * fps); i < n; i++) { const t = i / fps; runDrift(c, { ...OFF, ...plan(t) }, 1 / fps); see(c, t + 1 / fps); }
  return c;
}
const at = kmh => newDrift(0, 0, 0, kmh / 3.6), angle = c => c.b * DEG, kmh = c => c.v * 3.6;
const drifting = (side = 1) => drive(at(70), 0.8, t => ({ gas: 1, steer: t < 0.4 ? side : 0, hand: t < 0.15 }));

test('handbrake tap and steer: more than 15 degrees within half a second, to both sides', () => {
  for (const side of [1, -1]) { const c = drive(at(60), 0.5, t => ({ gas: 1, steer: side, hand: t < 0.12 })); assert.ok(angle(c) * side > 15, `${angle(c)}`); }
});
test('handbrake first, steering a moment later, also starts it', () => {
  const c = drive(at(60), 0.7, t => ({ gas: 1, steer: t > 0.25 ? 1 : 0, hand: t < 0.12 })); assert.ok(angle(c) > 15, `${angle(c)}`);
});
test('handbrake without steering only slows the car', () => {
  const c = drive(at(60), 1, () => ({ hand: true })); assert.equal(c.side, 0); assert.ok(Math.abs(angle(c)) < 0.01 && kmh(c) < 60);
});
test('gas and steering held start a drift; short taps, no gas or low speed keep grip', () => {
  assert.ok(angle(drive(at(70), 1, () => ({ gas: 1, steer: 1 }))) > 15);
  drive(at(70), 4, t => ({ gas: 1, steer: t % 0.4 < 0.25 ? 1 : 0 }), c => assert.equal(c.side, 0));
  drive(at(70), 2, () => ({ steer: 1 }), c => assert.equal(c.side, 0));
  assert.equal(drive(at(25), 0.6, () => ({ gas: 1, steer: 1 })).side, 0);
});
test('gas and no steering: the angle holds for 5 seconds and the car keeps its speed', () => {
  const c = drifting(), from = angle(c); assert.ok(from > 15);
  drive(c, 5, () => ({ gas: 1 }), c => assert.ok(Math.abs(angle(c) - from) < 5, `${from} became ${angle(c)}`)); assert.ok(kmh(c) > 45, `${kmh(c)}`);
});
test('steering in gives more angle, steering out gives less', () => {
  const c = drifting(), a = angle(c); drive(c, 0.2, () => ({ gas: 1, steer: 1 })); drive(c, 0.6, () => ({ gas: 1 })); const b = angle(c); assert.ok(b > a + 5);
  drive(c, 0.2, () => ({ gas: 1, steer: -1 })); drive(c, 0.6, () => ({ gas: 1 })); assert.ok(angle(c) < b - 5 && angle(c) > 8, `${angle(c)}`);
});
test('never spins: everything held for 10 seconds stays below the limit and the drift goes on', () => {
  for (const hand of [false, true]) { const c = drive(at(120), 10, () => ({ gas: 1, steer: 1, hand }), c => assert.ok(Math.abs(angle(c)) <= TUNE.max + 0.01)); if (!hand) assert.ok(c.side === 1 && kmh(c) > 30, `${kmh(c)}`); }
});
test('random keys for ten minutes: never past the limit, never a broken number', () => {
  let seed = 7, k = OFF; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  drive(at(60), 600, () => { if (rnd() < 0.06) k = { gas: +(rnd() < 0.7), brake: +(rnd() < 0.12), steer: Math.floor(rnd() * 3) - 1, hand: rnd() < 0.12 }; return k; }, c => { assert.ok([c.x, c.z, c.a, c.v, c.b, c.vx, c.vy, c.wheel, c.w].every(Number.isFinite)); assert.ok(Math.abs(angle(c)) <= TUNE.max + 0.01); });
});
test('lifting the gas straightens the car within 1.6 seconds, without swinging to the other side', () => {
  const c = drifting(); let least = 90; drive(c, 1.6, () => ({}), c => { least = Math.min(least, angle(c)); });
  assert.ok(Math.abs(angle(c)) < 3, `${angle(c)}`); assert.ok(least > -1, `${least}`); assert.equal(c.side, 0);
});
test('steering out and letting go near zero ends the drift with the gas still on', () => {
  const c = drifting(); let t = 0; while (c.side && Math.abs(c.goal) * DEG > 6 && t++ < 200) drive(c, 1 / 60, () => ({ gas: 1, steer: -1 })); drive(c, 2, () => ({ gas: 1 })); assert.equal(c.side, 0); assert.ok(Math.abs(angle(c)) < 2);
});
test('holding the other way swings into the opposite drift, once, and it holds there', () => {
  const c = drifting(); let turns = 0, was = 1; const see = c => { const s = Math.sign(angle(c)); if (s && s !== was) { turns++; was = s; } };
  drive(c, 1.2, () => ({ gas: 1, steer: -1 }), see); assert.ok(angle(c) < -15, `${angle(c)}`); drive(c, 3, () => ({ gas: 1 }), see); assert.ok(angle(c) < -15); assert.equal(turns, 1);
});
test('the front wheels counter-steer by themselves', () => { const c = drifting(); assert.ok(c.wheel < -0.2, `${c.wheel}`); });
test('too much angle costs speed and line: tightest near 35 degrees, slower and wider at the limit', () => {
  const held = deg => { const c = drifting(); c.goal = deg / DEG; drive(c, 12, () => ({ gas: 1 })); const h = c.h; drive(c, 0.5, () => ({ gas: 1 })); return { v: c.v, radius: c.v * 0.5 / (c.h - h) }; };
  const [a, b, c] = [20, 35, 50].map(held); assert.ok(a.v > b.v && b.v > c.v, `${a.v} ${b.v} ${c.v}`); assert.ok(b.radius < a.radius && b.radius < c.radius, `${a.radius} ${b.radius} ${c.radius}`);
});
test('too slow ends the drift', () => { const c = drifting(); drive(c, 4, () => ({ gas: 1, brake: 1, steer: 1 })); assert.equal(c.side, 0); });
test('standing still, steering does not turn the car', () => { const c = drive(at(0), 2, () => ({ steer: 1 })); assert.equal(c.a, 0); });
test('the same drive at 30 and 144 pictures a second ends at nearly the same place', () => {
  const plan = t => ({ gas: 1, steer: t < 0.5 ? 1 : t > 2 && t < 2.5 ? -1 : 0, hand: t < 0.1 }), [a, b] = [30, 144].map(fps => drive(at(70), 4, plan, () => {}, fps));
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 3, `${Math.hypot(a.x - b.x, a.z - b.z)}`); assert.ok(Math.abs(angle(a) - angle(b)) < 3);
});
test('no ending is sudden: the nose and the pull of the corner fade in every one', () => {
  for (const [name, keys] of Object.entries({ lift: () => ({}), 'lift, steer in': () => ({ steer: 1 }), 'steer out, let go': t => ({ gas: 1, steer: t < 0.4 ? -1 : 0 }), 'brake and gas': () => ({ gas: 1, brake: 1 }), 'handbrake and gas': () => ({ gas: 1, hand: true, steer: 1 }) })) {
    const c = drifting(); let pull = (c.r - c.turn) * c.v, nose = 0, jolt = 0; drive(c, 4, keys, c => { const p = (c.r - c.turn) * c.v; jolt = Math.max(jolt, Math.abs(p - pull) * 60); pull = p; nose = Math.max(nose, Math.abs(c.turn) * DEG); });
    assert.ok(nose < 60, `${name}: nose ${nose} degrees a second`); assert.ok(jolt < 32, `${name}: pull changes ${jolt} m/s3`);
  }
});
test('a short slip off the gas hardly costs angle, and a fading drift can be caught', () => {
  const c = drifting(), from = angle(c); drive(c, 0.15, () => ({})); drive(c, 1, () => ({ gas: 1 })); assert.ok(from - angle(c) < 6, `${from - angle(c)}`);
  drive(c, 0.6, () => ({})); const low = angle(c); drive(c, 0.8, () => ({ gas: 1, steer: 1 })); assert.ok(angle(c) > low + 5 && c.side === 1, `${low} ${angle(c)}`);
});
test('braking to a stop in a drift does not turn the car on the spot', () => {
  const c = drifting(); c.v = 35 / 3.6; let from = null, turned = 0; drive(c, 2, () => ({ brake: c.v > 0.1 ? 1 : 0, hand: true }), c => { if (c.v < 0.5) { from ??= c.a; turned = Math.max(turned, Math.abs(c.a - from) * DEG); } }); assert.ok(from !== null && turned < 3, `${turned}`); assert.equal(c.side, 0);
});
test('the engine changes up on the way to top speed, does not hunt between gears, and revs higher in a drift', () => {
  const e = newEngine(), c = at(0), gears = []; drive(c, 14, () => ({ gas: 1 }), c => { turnEngine(e, c, 1, 1 / 60); assert.ok(e.rpm > 800 && e.rpm <= 7600); if (gears.at(-1) !== e.gear) gears.push(e.gear); }); assert.ok(gears.length > 2 && gears.every((g, i) => g === i), `${gears}`);
  const d = drifting(), f = newEngine(), seen = []; drive(d, 6, () => ({ gas: 1 }), c => { turnEngine(f, c, 1, 1 / 60); if (seen.at(-1) !== f.gear) seen.push(f.gear); }); assert.ok(seen.length < 4 && f.rpm > 5000, `${seen} ${f.rpm}`);
});
test('counter-steering out of a drift and letting go at any moment does not jerk the car', () => {
  for (const gas of [1, 0]) for (let t0 = 0.1; t0 < 0.5; t0 += 0.05) { const c = drifting(); let pull = (c.r - c.turn) * c.v, jolt = 0; drive(c, 3, t => ({ gas, steer: t < t0 ? -1 : 0 }), c => { const p = (c.r - c.turn) * c.v; jolt = Math.max(jolt, Math.abs(p - pull) * 60); pull = p; }); assert.ok(jolt < 40, `gas ${gas}, let go after ${t0.toFixed(2)}: ${jolt}`); }
});
