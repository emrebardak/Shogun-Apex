import assert from 'node:assert/strict'; import { road, flat, none, calm, circle, slider, step, speed, angle, STEP } from './drivers.mjs'; import { newCar, putBack, shift, run, CARS, HELP } from '../src/rules/car.js';
for (const kind of ['ae86', 'r34']) {
  // straight ahead: quick, and close to the real cars
  let c = newCar(kind, flat), t = 0, h = 0; for (; t < 50; t += STEP) { step(c, { ...none(), gas: 1 }, flat); if (!h && c.vx > 27.8) h = t; } assert.ok(kind === 'r34' ? h > 4 && h < 6 : h > 5.5 && h < 8.5, `${kind} 0-100 in ${h}`); assert.ok(Math.abs(c.vy) < 0.01 && c.vx > 50, 'straight');
  // from the pass to the finish without a scratch
  c = newCar(kind, road, 100, 0); t = 0; let hits = 0; while (c.s < road.finish && t < 700) { const was = c.hit; step(c, calm(c), road); if (c.hit > was) hits++; t += STEP; } assert.ok(c.s >= road.finish && hits === 0, `${kind} calm run: ${c.s} m, ${hits} hits`);
  // a person holds a slide with keys only, and without counter-steering the car spins
  let held = 0, n = 0, spins = 0; for (const go of [3.4, 4.2, 5, 5.8]) { c = newCar(kind, flat); const st = { go }; for (t = 0; t < go + 6.6; t += STEP) { step(c, circle(c, 0.5, st), flat); if (t > go + 1.6) { n++; held += angle(c) > 0.17 && angle(c) < 1.1; } }
    HELP.now = 0; c = newCar(kind, flat); const s2 = { go }; let spun = false; for (t = 0; t < go + 7 && !spun; t += STEP) { step(c, circle(c, 0.5, s2, { counter: false }), flat); spun = t > go + 0.8 && (c.vx < 1.5 || angle(c) > 1.25); } spins += spun; HELP.now = 0.45; }
  assert.ok(held / n > 0.7, `${kind} held ${held / n}`); assert.ok(spins >= 3, `${kind} must spin when nobody counter-steers and nothing helps: ${spins} of 4`);
  // through the four hairpins, sliding
  c = newCar(kind, road, 4930, 0); const st = {}; let slide = 0, m = 0; for (t = 0; c.s < 5800 && t < 100; t += STEP) { step(c, slider(c, st, { brakeTo: 11 }), road); if (st.side) { m++; slide += Math.abs(angle(c)) > 0.17; } } assert.ok(c.s >= 5800 && slide / m > 0.4, `${kind} hairpins ${c.s} ${slide / m}`);
  // the foot brake only makes the car slower. In a slide the car goes the same way and has the same angle as without it
  const at = (v, g = 2) => { const q = newCar(kind, flat); q.vx = v; q.w = v / q.spec.tyre; q.gear = g; return q; }; c = at(27.8, 3); const z0 = c.z; for (t = 0; t < 6 && speed(c) > 0.3; t += STEP) step(c, { ...none(), brake: 1 }, flat); assert.ok(c.z - z0 < 42 && Math.abs(c.a) < 1e-6, 'brakes straight in ' + (c.z - z0));
  const slid = brake => { const q = at(18); for (let e = 0; e < 0.6; e += STEP) step(q, { ...none(), steer: 1, hand: e > 0.1 }, flat); const way = q.a - angle(q); for (let e = 0; e < 0.3; e += STEP) step(q, { ...none(), brake }, flat); return { turned: q.a - angle(q) - way, angle: angle(q), v: speed(q) }; }, x = slid(0), y = slid(1); if (process.env.V) console.log(kind, 'coasting', x, 'braking', y); assert.ok(y.v < x.v - 2 && Math.abs(y.turned - x.turned) < 0.1 && Math.abs(y.angle - x.angle) < 0.15, 'the brake turned the car');
  // the handbrake starts a slide, but a long pull does not spin the car
  for (const [pull, least] of [[0.3, 0.25], [1, 0.5]]) { c = at(14); let most = 0; for (t = 0; t < 2.5; t += STEP) { step(c, { ...none(), steer: +(t < pull + 0.1), hand: t > 0.1 && t < pull + 0.1 }, flat); if (speed(c) > 2) most = Math.max(most, Math.abs(Math.atan2(c.vy, c.vx))); } if (process.env.V) console.log(kind, 'pull', pull, (most * 57.3) | 0); assert.ok(most > least && most < 1.25, `handbrake ${pull} s: ${most}`); }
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
