// The drift, driven by a script that only has on/off keys like a keyboard. Run: node --test tests/drift.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs'; import { newDrift, runDrift, tuned, TUNE, gearsOf, wheelKmh } from '../src/drift/drift.js'; import { newEngine, turnEngine } from '../src/drift/sound.js'; import { EngineVoice, CARS } from '../src/drift/engine-voice.js'; import { CAR } from '../src/drift/cars.js'; import { newScore, runScore, LINK } from '../src/drift/score.js';  

const DEG = 180 / Math.PI, OFF = { gas: 0, brake: 0, steer: 0, hand: false };
// Drives for some seconds. plan(t) gives the keys, see(car, t) looks at every picture
function drive(c, seconds, plan, see = () => {}, fps = 60) {
  for (let i = 0, n = Math.round(seconds * fps); i < n; i++) { const t = i / fps; runDrift(c, { ...OFF, ...plan(t) }, 1 / fps); see(c, t + 1 / fps); }
  return c;
}
const RED = CARS.ae86.red, QUICK = 45 / TUNE.gain; // key times below are for 45 degrees a second, shorter when steering adds angle faster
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
  drive(at(70), 4, t => ({ gas: 1, steer: t % (TUNE.hold * 1.6) < TUNE.hold * 0.7 ? 1 : 0 }), c => assert.equal(c.side, 0));
  drive(at(70), 2, () => ({ steer: 1 }), c => assert.equal(c.side, 0));
  assert.equal(drive(at(TUNE.from - 15), 0.4, () => ({ gas: 1, steer: 1 })).side, 0);
});
test('gas and no steering: the angle holds for 5 seconds and the car keeps its speed', () => {
  const c = drifting(), from = angle(c); assert.ok(from > 15);
  drive(c, 5, () => ({ gas: 1 }), c => assert.ok(Math.abs(angle(c) - from) < 5, `${from} became ${angle(c)}`)); assert.ok(kmh(c) > 45, `${kmh(c)}`);
});
test('steering in gives more angle, steering out gives less', () => {
  const c = drifting(), a = angle(c); drive(c, 0.2, () => ({ gas: 1, steer: 1 })); drive(c, 0.6, () => ({ gas: 1 })); const b = angle(c); assert.ok(b > a + 5);
  drive(c, 0.2, () => ({ gas: 1, steer: -1 })); drive(c, 0.6, () => ({ gas: 1 })); assert.ok(angle(c) < b - 5 && angle(c) > 8, `${angle(c)}`);
});
test('everything held: the maximum angle is never passed until the car spins, and it spins only after the set time at the edge', () => {
  let edge = 0, late = null; const c = at(120); drive(c, 10, () => ({ gas: 1, steer: 1 }), (c, t) => { if (c.spun) { late ??= edge; return; } assert.ok(Math.abs(angle(c)) <= TUNE.max + 0.01); if (late === null && angle(c) > TUNE.max * 0.92) edge += 1 / 60; }); assert.ok(Math.abs(late - TUNE.spin) < 0.1, `${late}`);
});
test('a spin goes around once, ends standing and looking the way it came, and the car drives on', () => {
  const c = drifting(); drive(c, 8, () => (c.was ? {} : { gas: 1, steer: 1 }), () => { if (c.spun && !c.was) { c.was = 1; c.h0 = c.h; } }); assert.ok(c.was, 'it spun'); assert.equal(c.spun, 0); assert.ok(Math.abs(c.v) < 0.1 && angle(c) === 0 && Math.abs(c.h - c.h0) * DEG < 15, `${c.v} ${angle(c)}`); drive(c, 1, () => ({ gas: 1 })); assert.ok(kmh(c) > 20);
});
test('less angle in time saves the car, and a held drift below the edge never spins', () => {
  const c = drifting(); drive(c, 12, t => ({ gas: 1, steer: t % 1.5 < 1.2 ? 1 : -1 }), c => assert.equal(c.spun, 0)); const d = drifting(); drive(d, 15, () => ({ gas: 1 }), c => assert.equal(c.spun, 0));
});
test('a side switch takes about the time that is set, a short correction stays a correction', () => {
  const keep = TUNE.swap; for (const s of [0.6, 0.7, 0.9]) { TUNE.swap = s; const c = drifting(); c.goal = c.b = 43 / DEG; let t30 = null; drive(c, 2, () => ({ gas: 1, steer: -1 }), (c, t) => { if (t30 === null && angle(c) < -30) t30 = t; }); assert.ok(Math.abs(t30 - s) < 0.12 * 70 / Math.min(70, TUNE.gain), `${s}: ${t30}`); } TUNE.swap = keep;
});
test('a flick (short tap away, then in) starts with clearly more angle, small corrections start nothing', () => {
  for (const side of [1, -1]) { const [f, n] = [-side, 0].map(first => angle(drive(at(70), 0.9, t => ({ gas: 1, steer: t < 0.2 ? first : side }))) * side); assert.ok(f > n + 10, `${f} ${n}`); }
  drive(at(70), 4, t => ({ gas: 1, steer: t % 0.5 < 0.12 ? (Math.floor(t * 2) % 2 ? 1 : -1) : 0 }), c => assert.equal(c.side, 0));
});
test('handbrake and gas at a stop: the car stays, only the engine revs to the limiter, and it drives off after', () => {
  const c = at(0), e = newEngine(); drive(c, 1.5, () => ({ gas: 1, hand: true }), c => turnEngine(e, c, 1, 1 / 60)); assert.ok(c.v === 0 && c.z === 0); assert.ok(e.rpm > RED * 0.985, `${e.rpm}`); drive(c, 1.5, () => ({ hand: true }), c => turnEngine(e, c, 0, 1 / 60)); assert.ok(e.rpm < 1200, `${e.rpm}`); drive(c, 1, () => ({ gas: 1 })); assert.ok(kmh(c) > 20);
  assert.equal(drive(at(40), 5, () => ({ gas: 1, hand: true })).v, 0);
});
test('gas and brake together: a burnout. The car stands, the rear wheels spin on the limiter and smoke, and letting the brake go drives off', () => {
  for (const kind of Object.keys(CAR)) for (const from of [0, 40, 80, -15]) {
    const c = newDrift(0, 0, 0, from / 3.6, kind), e = newEngine(), both = () => ({ gas: 1, brake: 1 }), run = c => turnEngine(e, c, 1, 1 / 60); drive(c, 7, both, run); const { z } = c; drive(c, 2, both, run); assert.ok(c.v === 0 && c.z === z && c.gear === 1, `${kind} ${from}: ${c.v}`); assert.ok(c.slip > 10 && c.w > 50 && c.brake === 1 && e.rpm > CARS[kind].red * 0.985, `${kind} ${from}`);
    drive(c, 1, () => ({ gas: 1 })); assert.ok(kmh(c) > 18 && c.slip === 0 && c.burn === 0, `${kind} ${kmh(c)}`);
  }
  const c = at(0); drive(c, 1, () => ({ brake: 1 })); assert.ok(c.v < -3 && c.burn === 0, 'the brake alone still drives backwards'); const d = drifting(); drive(d, 0.3, () => ({ gas: 1, brake: 1 }), c => assert.equal(c.burn, 0)); assert.equal(d.side, 1);
});
test('steering in a burnout: a donut around the front wheels to that side, it ends when the brake is let go, and at speed there is none', () => {
  for (const kind of Object.keys(CAR)) for (const side of [1, -1]) {
    const c = newDrift(3, 5, 0.4, 0, kind), f = c.spec.base - c.spec.rear, nose = () => [c.x + f * Math.sin(c.a), c.z + f * Math.cos(c.a)], [x, z] = nose(), keys = () => ({ gas: 1, brake: 1, steer: side }); drive(c, 6, keys, () => assert.ok(Math.hypot(nose()[0] - x, nose()[1] - z) < 0.01 && c.v === 0)); const turns = (c.a - 0.4) * side / 2 / Math.PI; assert.ok(turns > 1.8 && turns < 3, `${kind} ${turns}`);
    drive(c, 1.5, () => ({ gas: 1 })); assert.ok(Math.abs(c.whirl) < 0.02 && kmh(c) > 25 && c.b === 0, `${c.whirl}`);
  }
  drive(at(44), 0.3, () => ({ gas: 1, brake: 1, steer: 1 }), c => assert.equal(c.whirl, 0));
});
test('in a donut the camera stays, and after it comes back behind the car', async () => {
  const { makeDriftCamera } = await import('../src/drift/camera.js'), { PerspectiveCamera } = await import('../lib/three.module.min.js'), off = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); let fast = 0;
  for (let held = 2; held < 4.6; held += 0.2) { const eye = new PerspectiveCamera(), chase = makeDriftCamera(eye), c = at(0), way = () => Math.atan2(c.x - eye.position.x, c.z - eye.position.z); let old = null; chase.update(c, c, 1 / 60); // let go at every angle
    drive(c, held, () => ({ gas: 1, brake: 1, steer: 1 }), c => { chase.update(c, c, 1 / 60); assert.ok(off(way()) < 0.3, `turned ${way()}`); });
    drive(c, 3, () => ({ gas: 1 }), c => { chase.update(c, c, 1 / 60); if (old !== null) fast = Math.max(fast, off(way() - old) * 60); old = way(); }); assert.ok(off(way() - c.h) < 0.05, `${off(way() - c.h)}`); }
  assert.ok(fast < 6, `comes back at ${fast} rad/s`); console.log('camera comes back at', fast);
});
test('random keys for ten minutes: never past the limit, never a broken number', () => {
  let seed = 7, k = OFF; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  drive(at(60), 600, () => { if (rnd() < 0.06) k = { gas: +(rnd() < 0.7), brake: +(rnd() < 0.12), steer: Math.floor(rnd() * 3) - 1, hand: rnd() < 0.12 }; return k; }, c => { assert.ok([c.x, c.z, c.a, c.v, c.b, c.vx, c.vy, c.wheel, c.w].every(Number.isFinite)); assert.ok(c.spun || Math.abs(angle(c)) <= TUNE.max + 0.01); });
});
test('lifting the gas straightens the car in about the time that is set, without swinging to the other side', () => {
  const c = drifting(); let least = 90; drive(c, TUNE.fade + 0.3, () => ({}), c => { least = Math.min(least, angle(c)); });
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
test('too much angle costs speed and line: slower with every degree, and at the same speed 35 degrees turns tightest', () => {
  const held = deg => { const c = drifting(); c.goal = deg / DEG; drive(c, 12, () => ({ gas: 1 })); const v = c.v; c.v = 18; const h = c.h; drive(c, 0.1, () => ({ gas: 1 })); return { v, radius: 1.8 / (c.h - h) }; };
  const [a, b, c] = [20, 35, 50].map(held); assert.ok(a.v > b.v && b.v > c.v, `${a.v} ${b.v} ${c.v}`); assert.ok(b.radius < a.radius && b.radius < c.radius, `${a.radius} ${b.radius} ${c.radius}`);
});
test('too slow ends the drift', () => { const c = drifting(); drive(c, 4, () => ({ gas: 1, brake: 1, steer: 1 })); assert.equal(c.side, 0); });
test('standing still, steering does not turn the car', () => { const c = drive(at(0), 2, () => ({ steer: 1 })); assert.equal(c.a, 0); });
test('the same drive at 30 and 144 pictures a second ends at nearly the same place', () => {
  const plan = t => ({ gas: 1, steer: t < 0.5 ? 1 : t > 2 && t < 2.5 ? -1 : 0, hand: t < 0.1 }), [a, b] = [30, 144].map(fps => drive(at(70), 4, plan, () => {}, fps));
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 3, `${Math.hypot(a.x - b.x, a.z - b.z)}`); assert.ok(Math.abs(angle(a) - angle(b)) < 3);
});
test('no ending is sudden: the nose and the pull of the corner fade in every one', () => {
  for (const [name, keys] of Object.entries({ lift: () => ({}), 'lift, steer in': () => ({ steer: 1 }), 'steer out, let go': t => ({ gas: 1, steer: t < 0.4 * QUICK ? -1 : 0 }), 'brake and gas': () => ({ gas: 1, brake: 1 }), 'handbrake and gas': () => ({ gas: 1, hand: true, steer: 1 }) })) {
    const c = drifting(); let pull = (c.r - c.turn) * c.v, nose = 0, jolt = 0; drive(c, 4, keys, c => { const p = (c.r - c.turn) * c.v; jolt = Math.max(jolt, Math.abs(p - pull) * 60); pull = p; nose = Math.max(nose, Math.abs(c.turn) * DEG); });
    assert.ok(nose < Math.max(60, TUNE.gain) * 1.3, `${name}: nose ${nose} degrees a second`); assert.ok(jolt < 32, `${name}: pull changes ${jolt} m/s3`);
  }
});
test('a short slip off the gas hardly costs angle, and a fading drift can be caught', () => {
  const c = drifting(), from = angle(c); drive(c, 0.15, () => ({})); drive(c, 1, () => ({ gas: 1 })); assert.ok(from - angle(c) < 6, `${from - angle(c)}`);
  drive(c, 0.6, () => ({})); const low = angle(c); drive(c, 0.8, () => ({ gas: 1, steer: 1 })); assert.ok(angle(c) > low + 5 && c.side === 1, `${low} ${angle(c)}`);
});
test('braking to a stop in a drift does not turn the car on the spot', () => {
  const c = drifting(); c.v = 35 / 3.6; let from = null, turned = 0; drive(c, 2 + TUNE.fade, () => ({ brake: c.v > 0.1 ? 1 : 0, hand: c.v > 0.1 }), c => { if (c.v < 0.5) { from ??= c.a; turned = Math.max(turned, Math.abs(c.a - from) * DEG); } }); assert.ok(from !== null && turned < 3, `${turned}`); assert.equal(c.side, 0);
});
test('counter-steering out of a drift and letting go at any moment does not jerk the car', () => {
  for (const gas of [1, 0]) for (let t0 = 0.1 * QUICK; t0 < 0.5 * QUICK; t0 += 0.05 * QUICK) { const c = drifting(); let pull = (c.r - c.turn) * c.v, jolt = 0; drive(c, 3, t => ({ gas, steer: t < t0 ? -1 : 0 }), c => { const p = (c.r - c.turn) * c.v; jolt = Math.max(jolt, Math.abs(p - pull) * 60); pull = p; }); assert.ok(jolt < 40, `gas ${gas}, let go after ${t0.toFixed(2)}: ${jolt}`); }
});
test('the engine changes up through the gears without hunting, and a big drift angle reaches the limiter', () => {
  const e = newEngine(), c = at(0), gears = []; drive(c, 10, () => ({ gas: 1 }), c => { turnEngine(e, c, 1, 1 / 60); assert.ok(e.rpm >= 900 && e.rpm <= RED); if (gears.at(-1) !== e.gear) gears.push(e.gear); }); assert.ok(gears.length > 2 && gears.every((g, i) => g === i), `${gears}`);
  const d = drifting(), f = newEngine(), seen = []; let top = 0; drive(d, 5, () => ({ gas: 1, steer: 1 }), c => { turnEngine(f, c, 1, 1 / 60); top = Math.max(top, f.rpm); if (seen.at(-1) !== f.gear) seen.push(f.gear); }); assert.ok(top > RED * 0.98 && seen.length < 5, `${top} ${seen}`);
});
test('the sound: clean, louder on gas, a limiter that beats, a turbo that blows off and bangs after lifting', () => {
  const wav = f => { const b = readFileSync(new URL(`../assets/sound/${f}.wav`, import.meta.url)); return Float32Array.from(new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length)), v => v / 32768); }, book = JSON.parse(readFileSync(new URL('../assets/sound/sound.json', import.meta.url))), sounds = Object.fromEntries([...Object.keys(CAR), 'extras'].map(k => [k, wav(k)])), rate = 24000;
  const loud = d => Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length), play = (kind, mix, now, seconds, v = new EngineVoice(rate, book, sounds, kind)) => { Object.assign(v.mix, mix); v.set(now); const d = new Float32Array(rate * seconds); for (let i = 0; i < d.length; i += 128) v.render(d.subarray(i, i + 128)); assert.ok(d.every(x => Math.abs(x) <= 1)); return [d, v]; };
  for (const kind of Object.keys(CAR)) {
    const red = CARS[kind].red, high = Math.min(6000, red * 0.92) /* below the limiter */, [on, v] = play(kind, { bangs: 0, turbo: 0 }, { rpm: high, gas: 1, slip: 0 }, 1.5); assert.ok(v.boost > 0.7, kind); const [off] = play(kind, {}, { rpm: high - 500, gas: 0 }, 1, v); assert.ok(loud(on.subarray(rate)) > 1.5 * loud(off.subarray(rate / 2)));
    const [, w] = play(kind, { engine: 0, tyres: 0 }, { rpm: high, gas: 1 }, 1.5); w.set({ rpm: high - 200, gas: 0 }); w.render(new Float32Array(128)); assert.ok(w.shots.length === (CARS[kind].belt || !CARS[kind].boost ? 0 : 1) && w.fire > 0.4, 'blow-off and anti-lag start'); const [bangs] = play(kind, { turbo: 0 }, {}, 0.6, w); assert.ok(loud(bangs) > 0.02);
    const [lim] = play(kind, { bangs: 0, turbo: 0, tyres: 0 }, { rpm: red, gas: 1 }, 2), steps = Array.from({ length: 200 }, (_, i) => loud(lim.subarray(rate + i * 120, rate + i * 120 + 240))).sort((a, b) => a - b); assert.ok(steps[180] > 1.6 * steps[20], `${steps[20]} ${steps[180]}`);
  }
});
test('the boost gauge rises on gas and drops when the gas is lifted', () => {
  const e = newEngine(), c = drive(at(0), 4, () => ({ gas: 1 }), c => turnEngine(e, c, 1, 1 / 60)); assert.ok(e.boost > 0.5 && e.boost <= 1, `${e.boost}`); drive(c, 0.5, () => ({}), c => turnEngine(e, c, 0, 1 / 60)); assert.ok(e.boost < 0.05, `${e.boost}`);
});
test('points: more for angle and speed, times up to 5, a short break keeps the chain and a long one banks it', () => {
  const run = (p, deg, kmh, seconds) => { let banked = 0; for (let i = 0; i < Math.round(seconds * 60); i++) banked += runScore(p, { b: deg / DEG, v: kmh / 3.6 }, 1 / 60); return banked; }, one = (deg, kmh) => { const p = newScore(); run(p, deg, kmh, 1); return p.chain; };
  assert.equal(one(9, 80), 0); assert.equal(one(40, 28), 0); assert.ok(one(40, 80) > one(20, 80) && one(40, 80) > one(40, 50)); assert.equal(one(30, 80), one(-30, 80)); assert.ok(Math.abs(one(55, 150) - 340) < 0.01);
  const p = newScore(1e9); run(p, 30, 60, 3); assert.equal(p.times, 2); const open = p.chain; assert.equal(run(p, 0, 60, LINK - 0.2), 0); assert.equal(p.chain, open); run(p, -30, 60, 9); assert.equal(p.times, 5); const all = Math.round(p.chain) * 5;
  assert.equal(run(p, 0, 60, LINK + 1), 1); assert.deepEqual([p.total, p.won, p.chain, p.times, p.best], [all, all, 0, 1, 1e9]);
  run(p, 40, 60, 2); assert.equal(runScore(p, { b: 1, v: 15, spun: 1 }, 1 / 60), -1); assert.deepEqual([p.total, p.chain], [all, 0]); assert.equal(runScore(p, { b: 1, v: 15, spun: 1 }, 1 / 60), 0);
});
test('all cars drift: they start, hold, end and never break, and the Suzume is exactly what the sliders say', () => {
  const plain = tuned('ae86'); for (const k in TUNE) assert.equal(plain[k], TUNE[k]);
  for (const kind of Object.keys(CAR)) {
    const c = drive(newDrift(0, 0, 0, 20, kind), 0.9, t => ({ gas: 1, steer: t < 0.4 ? 1 : 0, hand: t < 0.15 })), e = newEngine(), b = angle(c); let changes = 0, was = 0; assert.ok(b > 20, `${kind} ${b}`);
    drive(c, 6, () => ({ gas: 1 }), c => { turnEngine(e, c, 1, 1 / 60); assert.ok(e.rpm <= CARS[kind].red); if (e.gear !== was) { changes++; was = e.gear; } }); assert.ok(c.side === 1 && Math.abs(angle(c) - b) < 8 && kmh(c) > 40 && changes < 5, `${kind} ${b} ${angle(c)} ${kmh(c)} ${changes}`);
    drive(c, 5, () => ({})); assert.equal(c.side, 0); assert.ok(Math.abs(angle(c)) < 2);
  }
});
test('the cars feel different: angle speed, grip, power and time to spin', () => {
  const at = kind => newDrift(0, 0, 0, 20, kind), into = kind => angle(drive(at(kind), 0.8, () => ({ gas: 1, steer: 1 }))); assert.ok(into('rx7') > into('ae86') + 4 && into('ae86') > into('r34') + 4, `${into('rx7')} ${into('ae86')} ${into('r34')}`);
  const fast = kind => drive(newDrift(0, 0, 0, 0, kind), 4, () => ({ gas: 1 })).v; assert.ok(fast('r34') > 1.08 * fast('ae86')); assert.ok(tuned('brz').grip > 1.1 * TUNE.grip && tuned('s14').max > TUNE.max && tuned('rx7').spin < TUNE.spin);
});
test('the sliders: only moved ones are kept, and nonsense from the browser gives the start values', async () => {
  const { all, changed, restore } = await import('../src/drift/sliders.js'), first = { ...all() }; assert.deepEqual(changed(), {}); restore({ gain: 40, max: 500, grip: 'x', bangs: 200 }); assert.deepEqual(changed(), { gain: 40, bangs: 200 }); assert.equal(TUNE.gain, 40); restore(null); assert.deepEqual(all(), first);
});
test('snow: slower to stop, wider bends, and nothing of it reaches the asphalt', () => {
  const stop = snow => { const c = at(80); c.snow = snow; let t = 0; while (c.v > 0.3 && t < 20) { runDrift(c, { ...OFF, brake: 1 }, 1 / 60); t += 1 / 60; } return t; }, turn = snow => { const c = at(80); c.snow = snow; return drive(c, 1, () => ({ steer: 0.6 })).h; };
  assert.ok(stop(true) > 1.6 * stop(false), `${stop(true)}`); assert.ok(turn(true) < 0.75 * turn(false), `${turn(true)}`); assert.deepEqual(tuned('ae86', false), tuned('ae86'));
  for (const kind in CAR) { const c = newDrift(0, 0, 0, 45 / 3.6, kind); c.snow = true; drive(c, 3, t => ({ gas: 1, steer: t < 0.5 ? 1 : 0, hand: t < 0.15 })); assert.ok(angle(c) > 10 && !c.spun, `${kind} does not hold a drift on snow: ${angle(c)}`); }
});
test('gas and brake held together: the brake light does not flicker, S alone still goes backwards without it', () => { for (const kind of Object.keys(CAR)) for (const v of [0, 20]) { const c = newDrift(0, 0, 0, v, kind); for (let i = 0; i < 600; i++) { runDrift(c, { gas: 1, brake: 1, steer: 0, hand: false }, 1 / 60); assert.equal(c.brake, 1, `${kind} ${i}`); } for (let i = 0; i < 60; i++) runDrift(c, { gas: 0, brake: 1, steer: 0, hand: false }, 1 / 60); assert.ok(c.v < -1); assert.equal(c.brake, 0); } });
test('the grip tune: gas and steering never start a drift, it is faster, brakes shorter, turns tighter with speed, and the handbrake only gives a short slide', () => {
  for (const kind of Object.keys(CAR)) {
    const car = (race, v = 0) => Object.assign(newDrift(0, 0, 0, v / 3.6, kind), { race }), run = (c, s, keys, see) => drive(c, s, () => keys, see), e = newEngine(); let gears = 0;
    const c = run(car(true), 30, { gas: 1 }, c => { turnEngine(e, c, 1, 1 / 60); assert.ok(Number.isFinite(e.rpm) && e.rpm <= CARS[kind].red); gears = Math.max(gears, e.gear); }), d = run(car(false), 30, { gas: 1 }); assert.ok(kmh(c) > 245 && kmh(c) > 1.6 * kmh(d) && gears === 5, `${kind} ${kmh(c)} ${kmh(d)} ${gears}`);
    drive(car(true, 90), 6, t => ({ gas: 1, steer: t % 1 < 0.2 ? -1 : 1 }), c => assert.ok(c.side === 0 && Math.abs(angle(c)) < 4, `${angle(c)}`)); const [a, b] = [true, false].map(race => run(car(race, 100), 6, { brake: 1 }, c => { if (c.v < 0.3) c.stood ??= c.z; }).stood); assert.ok(a < 0.8 * b, `${a} ${b}`);
    const pull = v => { const c = run(car(true, v), 0.8, { steer: 1 }); return (c.r - c.turn) * c.v; }; assert.ok(pull(200) > 1.3 * pull(80), `${pull(200)} ${pull(80)}`); const hard = run(car(true, 150), 0.6, { steer: 1, brake: 1 }), soft = run(car(true, 150), 0.6, { steer: 1 }); assert.ok(hard.h * 1.2 < soft.h, 'braking takes grip from the corner');
    const h = drive(car(true, 80), 0.6, t => ({ gas: 1, steer: 1, hand: t < 0.2 })); assert.ok(angle(h) > 10, `${angle(h)}`); run(h, 1.5, { gas: 1, steer: 1 }); assert.ok(h.side === 0 && Math.abs(angle(h)) < 6, `${angle(h)}`);
  }
});
test('manual gears: one press is one gear, the engine is never turned too fast, and the automatic does not listen to the keys', () => {
  const c = newDrift(0, 0, 0, 30); Object.assign(c, { race: true, manual: true, cog: 2 }); const press = k => { for (let i = 0; i < 4; i++) runDrift(c, { ...OFF, gas: 1, ...k }, 1 / 240); runDrift(c, { ...OFF, gas: 1 }, 1 / 60); }; /* also when a picture has several calls, or is shorter than one step */
  press({ up: true }); assert.equal(c.cog, 3); press({ up: true }); assert.equal(c.cog, 4); press({ down: true }); assert.equal(c.cog, 3); press({ down: true }); press({ down: true }); press({ down: true }); assert.equal(c.cog, 1, '1st would be far too fast at 108 km/h'); for (let i = 0; i < 9; i++) press({ up: true }); assert.equal(c.cog, 5);
  const e = newEngine(); turnEngine(e, c, 1, 1 / 60); assert.equal(e.gear, 5); drive(c, 6, () => ({ brake: 1 }), c => { if (c.v > -0.2 && c.v < 0.2) c.first ??= c.cog; }); assert.equal(c.first ?? c.cog, 0, 'standing: first gear'); const a = newDrift(0, 0, 0, 30); runDrift(a, { ...OFF, gas: 1, up: true }, 1 / 60); assert.equal(a.cog, 0);
});
test('manual gears: good shifting is as fast as the automatic, a wrong gear is slow, 1st sits on the limiter, and a drift holds in the right gear', () => {
  const good = c => ({ gas: 1, up: wheelKmh(c, 1) > 0.965 * gearsOf(c)[c.cog] && !c.asked }), far = (kind, race, manual, plan) => { const c = newDrift(0, 0, 0, 0, kind); Object.assign(c, { race, manual }); return drive(c, 12, () => plan(c)); };
  for (const kind of Object.keys(CAR)) for (const race of [true, false]) {
    const auto = far(kind, race, false, () => ({ gas: 1 })), best = far(kind, race, true, good), first = far(kind, race, true, () => ({ gas: 1 })), high = far(kind, race, true, c => ({ gas: 1, up: !c.asked })); assert.ok(best.z > 0.95 * auto.z && best.z < 1.04 * auto.z, `${kind} ${race} ${best.z} ${auto.z}`); assert.ok(high.z < 0.85 * best.z, `${kind} ${race} ${high.z} ${best.z}`);
    const top = gearsOf(first)[0], e = newEngine(); drive(first, 1, () => ({ gas: 1 }), c => turnEngine(e, c, 1, 1 / 60)); assert.ok(kmh(first) > 0.95 * top && kmh(first) < 1.02 * top && e.rpm > 0.97 * CARS[kind].red, `${kmh(first)} ${top}`);
  }
  const hold = cog => { const c = drifting(); Object.assign(c, { manual: true, cog }); return drive(c, 6, () => ({ gas: 1 })); }, [one, two, four] = [0, 1, 3].map(hold), auto = drive(drifting(), 6, () => ({ gas: 1 })); assert.ok(Math.abs(kmh(two) - kmh(auto)) < 4 && two.side === 1, `${kmh(two)} ${kmh(auto)}`); assert.ok(kmh(one) < kmh(two) - 10 && one.side === 1, `${kmh(one)}`); assert.ok(kmh(four) < kmh(two) - 4, `too high a gear is slower in a drift: ${kmh(four)} ${kmh(two)}`);
});
