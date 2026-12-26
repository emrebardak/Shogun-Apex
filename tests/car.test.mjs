import assert from 'node:assert/strict'; import { road, flat, none, calm, circle, beginner, step, speed, angle, STEP } from './drivers.mjs'; import { newCar, putBack, shift, run, CARS, HELP } from '../src/rules/car.js';
for (const kind of ['ae86', 'r34']) {
  // straight ahead: quick, and close to the real cars
  let c = newCar(kind, flat), t = 0, h = 0; for (; t < 50; t += STEP) { step(c, { ...none(), gas: 1 }, flat); if (!h && c.vx > 27.8) h = t; } assert.ok(kind === 'r34' ? h > 4 && h < 6 : h > 5.5 && h < 8.5, `${kind} 0-100 in ${h}`); assert.ok(Math.abs(c.vy) < 0.01 && c.vx > 50, 'straight');
  // from the pass to the finish without a scratch
  c = newCar(kind, road, 100, 0); t = 0; let hits = 0; while (c.s < road.finish && t < 700) { const was = c.hit; step(c, calm(c), road); if (c.hit > was) hits++; t += STEP; } assert.ok(c.s >= road.finish && hits === 0, `${kind} calm run: ${c.s} m, ${hits} hits`);
  // without help the car spins when nobody counter-steers
  HELP.now = 0; let spins = 0; for (const go of [3.4, 4.2, 5, 5.8]) { c = newCar(kind, flat); const st = { go }; let spun = false; for (t = 0; t < go + 7 && !spun; t += STEP) { step(c, circle(c, 0.5, st, { counter: false }), flat); spun = t > go + 0.8 && (c.vx < 1.5 || angle(c) > 1.25); } spins += spun; } assert.ok(spins >= 3, `${kind} spins ${spins} of 4`); HELP.now = 0.7;
  // with the normal help a beginner slides through the four hairpins, with either brake, and never counter-steers
  for (const how of ['hand', 'brake']) { c = newCar(kind, road, 4930, 0); const st = {}; let slide = 0, m = 0, hits = 0; for (t = 0; c.s < 5800 && t < 70; t += STEP) { const was = c.hit; step(c, beginner(c, st, how, 12), road); hits += c.hit > was; if (st.on) { m++; slide += Math.abs(angle(c)) > 0.2; } } if (process.env.V) console.log(kind, how, (slide / m).toFixed(2), 'hits', hits, 'time', t.toFixed(0)); if (process.env.V !== "all") assert.ok(c.s >= 5800 && slide / m > 0.5 && hits <= 4, `${kind} ${how}: ${c.s} m, ${slide / m} sliding, ${hits} hits`); }
  // brakes: from 100 km/h to nothing in less than 40 m
  c = newCar(kind, flat); c.vx = 27.8; c.w = 27.8 / c.spec.tyre; const p0 = c.z; for (t = 0; t < 6 && speed(c) > 0.3; t += STEP) step(c, { ...none(), brake: 1 }, flat); assert.ok(Math.abs(c.z - p0) < 40, 'brakes ' + (c.z - p0));
  // keys released in the middle of a slide: the car comes straight by itself
  c = newCar(kind, flat); c.vx = 20; c.w = 20 / c.spec.tyre; c.gear = 2; for (t = 0; t < 1.2; t += STEP) step(c, { ...none(), gas: 1, steer: 1, hand: t < 0.25 }, flat); assert.ok(angle(c) > 0.35, 'slides ' + angle(c)); for (t = 0; t < 2.2; t += STEP) step(c, none(), flat); assert.ok(Math.abs(angle(c)) < 0.15, 'comes back ' + angle(c));
  // in the parking area the arrow and the throttle alone hold a circle, without touching a wall
  for (const how of ['hand', 'brake']) { c = newCar(kind, road, 32, 9); let m = 0, slid = 0, hits = 0; for (t = 0; t < 14; t += STEP) { const was = c.hit, tap = t > 1.65 && t < 1.95; step(c, { ...none(), gas: +(how === 'hand' || !tap), brake: +(tap && how === 'brake'), hand: tap && how === 'hand', steer: +(t > 1.65) }, road); hits += c.hit > was; if (t > 3) { m++; slid += Math.abs(angle(c)) > 0.3; } } if (process.env.V) console.log(kind, how, 'circle', (slid / m).toFixed(2), 'hits', hits, 'km/h', (speed(c) * 3.6) | 0); assert.ok(hits === 0 && slid / m > 0.95, `${kind} ${how} circle: ${hits} hits, ${slid / m} sliding`); }
  // any keys at all: no broken numbers, never off the road, and it always drives on
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; c = newCar(kind, road, 4900, 0);
  for (let i = 0; i < 10000; i++) { if (i === 5000) c.manual = true; const k = { gas: +(rnd() < 0.7), brake: +(rnd() < 0.15), steer: (rnd() * 3 | 0) - 1, hand: rnd() < 0.15, up: rnd() < 0.1, down: rnd() < 0.1, kick: rnd() < 0.1 }; for (let j = 0; j < 30; j++) step(c, k, road); assert.ok([c.x, c.z, c.y, c.a, c.vx, c.vy, c.r, c.w, c.rpm].every(Number.isFinite), 'broken number'); assert.ok(road.hold(c.s, c.d, 0.8) === null, `off the road ${c.s} ${c.d}`); assert.ok(speed(c) < 80); }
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
