import assert from 'node:assert/strict'; import { road, flat, none, calm, step, speed, angle, STEP } from './drivers.mjs'; import { newCar, putBack, shift, run, CARS } from '../src/rules/car.js';
for (const kind of ['ae86', 'r34']) {
  // straight ahead: quick, and close to the real cars
  let c = newCar(kind, flat), t = 0, h = 0; for (; t < 50; t += STEP) { step(c, { ...none(), gas: 1 }, flat); if (!h && c.vx > 27.8) h = t; } assert.ok(kind === 'r34' ? h > 3.3 && h < 6 : h > 4.8 && h < 8.5, `${kind} 0-100 in ${h}`); assert.ok(Math.abs(c.vy) < 0.01 && c.vx > 50, 'straight');
  // from the pass to the finish without a scratch
  c = newCar(kind, road, 100, 0); t = 0; let hits = 0; while (c.s < road.finish && t < 700) { const was = c.hit; step(c, calm(c), road); if (c.hit > was) hits++; t += STEP; } assert.ok(c.s >= road.finish && hits === 0, `${kind} calm run: ${c.s} m, ${hits} hits`);
  // the rear always holds: full throttle, full arrow, handbrake, in corners and on the open, at every speed
  const bendy = { ...flat, bendAt: () => 1 / 40 }; for (const kmh of [30, 45, 60, 85, 110, 150]) for (const hand of [false, true]) { c = newCar(kind, bendy); c.vx = kmh / 3.6; c.gear = kmh > 60 ? 3 : 2; c.w = c.vx / c.spec.tyre; let most = 0; for (t = 0; t < 3; t += STEP) { step(c, { ...none(), gas: 1, steer: t < 1.5 ? 1 : -1, hand: hand && t > 0.4 && t < 1 }, bendy); if (speed(c) > 6) most = Math.max(most, Math.abs(c.vy - c.spec.base * c.spec.front * c.r) / c.vx); } assert.ok(most < 0.15, `${kind} slides at ${kmh}: ${most}`); }
  // the foot brake only makes the car slower
  const at = (v, g = 2) => { const q = newCar(kind, flat); q.vx = v; q.w = v / q.spec.tyre; q.gear = g; return q; }; c = at(27.8, 3); const z0 = c.z; for (t = 0; t < 6 && speed(c) > 0.3; t += STEP) step(c, { ...none(), brake: 1 }, flat); assert.ok(c.z - z0 < 42 && Math.abs(c.a) < 1e-6, 'brakes straight in ' + (c.z - z0));
  // any keys at all: no broken numbers, never off the road, and it always drives on
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; c = newCar(kind, road, 4900, 0);
  for (let i = 0; i < 10000; i++) { if (i === 5000) c.manual = true; const k = { gas: +(rnd() < 0.7), brake: +(rnd() < 0.15), steer: (rnd() * 3 | 0) - 1, hand: rnd() < 0.15, up: rnd() < 0.1, down: rnd() < 0.1 }; for (let j = 0; j < 30; j++) step(c, k, road); assert.ok([c.x, c.z, c.y, c.a, c.vx, c.vy, c.r, c.w, c.rpm].every(Number.isFinite), 'broken number'); assert.ok(road.hold(c.s, c.d, 0.8) === null, `off the road ${c.s} ${c.d}`); assert.ok(speed(c) < 80); }
  c.manual = false; putBack(c, road, Math.min(c.s, 7000)); const from = c.s; for (t = 0; t < 12; t += STEP) step(c, calm(c), road); assert.ok(c.s > from + 60, `drives on ${from} ${c.s}`);
  // gears
  c = newCar(kind, flat); c.manual = true; for (t = 0; t < 3; t += STEP) step(c, { ...none(), gas: 1 }, flat); assert.equal(c.gear, 1); assert.ok(c.rpm > CARS[kind].red * 0.95 && c.rpm < CARS[kind].red * 1.12, 'rev limit ' + c.rpm);
  assert.ok(shift(c, 1)); assert.equal(c.gear, 2); c.wait = 0; for (t = 0; t < 4; t += STEP) step(c, { ...none(), gas: 1 }, flat); assert.equal(shift(c, -1), false, 'no first gear at high speed'); assert.ok(c.refused > 0);
  c = newCar(kind, flat); c.manual = true; assert.ok(shift(c, -1)); assert.equal(c.gear, -1); for (t = 0; t < 2; t += STEP) step(c, { ...none(), gas: 1 }, flat); assert.ok(c.vx < -2, 'reverse');
  c = newCar(kind, flat); for (t = 0; t < 2; t += STEP) step(c, { ...none(), brake: 1 }, flat); assert.ok(c.gear === -1 && c.vx < -2, 'automatic reverse'); for (t = 0; t < 3; t += STEP) step(c, { ...none(), gas: 1 }, flat); assert.ok(c.gear > 0 && c.vx > 2, 'and forward again');
  // every screen the same
  const end = fps => { const q = newCar(kind, road, 3000, 0); for (let i = 0; i < fps * 5; i++) run(q, { ...none(), gas: 1, steer: i / fps > 4.5 ? 1 : 0 }, road, 1 / fps); return q; }, a = end(60), b = end(165); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.6, 'same at 60 and 165');
}
console.log('car ok');
