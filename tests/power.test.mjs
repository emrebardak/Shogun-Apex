// Power parts: an original car drives as it did before there were parts, every part does what it says, and no car gets too fast for the leaderboard.
import test from 'node:test'; import assert from 'node:assert/strict';
import { newDrift, runDrift, tuned, topOf, shift } from '../src/drift/drift.js'; import { CAR } from '../src/drift/cars.js'; import { KITS, POWER, ENGINES, gain, psOf, voiceOf } from '../src/drift/power.js';
const ALL = Object.fromEntries(Object.keys(KITS).map(k => [k, 3])), only = (k, n = 3) => ({ [k]: n }), OFF = { gas: 0, brake: 0, steer: 0, hand: false };
const go = (kind, parts, race, seconds, plan = () => ({ gas: 1 })) => { const c = Object.assign(newDrift(0, 0, 0, 0, kind), { race, parts }); for (let i = 0; i < seconds * 60; i++) runDrift(c, { ...OFF, ...plan(i / 60, c) }, 1 / 60); return c; };
test('an original car drives as on 2026-12-30, before the parts', () => {
  const was = { ae86: [-75.037321, 2613.03126], r34: [-134.348398, 2992.432375], s14: [449.051062, 2707.512714], rx7: [825.388542, 2899.10109], beetle: [457.597395, 2799.391656], hilux: [241.173916, 2429.192087] };
  for (const kind in was) for (const race of [false, true]) for (const parts of [null, {}]) { const c = Object.assign(newDrift(0, 0, 0, 0, kind), { race, parts, manual: race }); for (let i = 0; i < 1500; i++) runDrift(c, { gas: i % 400 < 340 ? 1 : 0, brake: i % 700 > 660 ? 1 : 0, steer: i % 300 > 180 ? (i % 600 > 300 ? 1 : -1) : 0, hand: i % 500 > 480, up: i % 90 === 0, down: false }, 1 / 60); assert.ok(Math.abs(c.x + 3 * c.z + 7 * c.a + 11 * c.v - was[kind][+race]) < 0.01, `${kind} ${race}`); }
});
test('no car with all parts is too fast for the leaderboard, and none is left behind', () => { for (const k in CAR) { if (CAR[k].out) continue; assert.ok(topOf(k, ALL) / 3.6 < 90, `${k} ${topOf(k, ALL)}`); assert.ok(go(k, ALL, true, 60).v < 90); assert.ok(psOf(k, ALL) > psOf(k, null)); for (const race of [false, true]) assert.ok(go(k, ALL, race, 4).v > 1.05 * go(k, null, race, 4).v, k); } });
test('an engine changes the power and the sound and nothing else, in every car, and with all parts it stays below the limit of the leaderboard', () => {
  let was = 1; for (const [e, { power, price, name }] of Object.entries(ENGINES)) { assert.ok(power > was && price > 0 && name, e); was = power;
    for (const k in CAR) { if (CAR[k].out) continue; const on = { engine: e }, full = { ...ALL, engine: e }; for (const race of [false, true]) { const a = tuned(k, false, race), b = tuned(k, false, race, on); assert.ok(Math.abs(b.power / a.power - power) < 1e-9); assert.deepEqual({ ...b, power: 0, lag: 0 }, { ...a, power: 0, lag: 0 }); assert.ok(go(k, on, race, 4).v > go(k, null, race, 4).v, k + e); assert.ok(go(k, full, race, 60).v < 90, k + e); }
      assert.ok(topOf(k, full) / 3.6 < 90); assert.equal(psOf(k, on), Math.round(CAR[k].ps * power)); assert.equal(voiceOf(k, on), e); } }
  for (const parts of [null, {}, { engine: 0 }, { engine: 'constructor' }]) { assert.equal(voiceOf('r34', parts), 'r34'); assert.equal(gain('r34', parts), 1); }
});
test('each part has its good and its other side, and more steps do more', () => {
  const T = (k, n) => tuned('ae86', false, false, only(k, n)), o = tuned('ae86'); assert.ok(T('exhaust').power > T('exhaust', 1).power && T('exhaust', 1).power > o.power);
  assert.ok(T('tyres').grip > o.grip && T('tyres').max < o.max); assert.ok(T('gearbox').pull > o.pull); assert.ok(T('weight').snap > o.snap && T('weight').gain > o.gain && T('weight').spin < o.spin); assert.equal(T('turbo').power, o.power); assert.ok(T('turbo').turbo > 0);
  const cut = parts => { const c = Object.assign(newDrift(0, 0, 0, 10), { manual: true, parts }); assert.ok(shift(c, 1)); return c.cut; }; assert.ok(cut(only('gearbox')) < cut(only('gearbox', 1)) && cut(only('gearbox', 1)) < cut(null));
});
test('the turbo needs its moment, loses it without gas, and the Kuma never has one', () => {
  const c = go('ae86', only('turbo'), false, POWER.turboLag / 2); assert.ok(c.spool > 0.4 && c.spool < 0.6, `${c.spool}`); assert.equal(go('ae86', only('turbo'), false, 2).spool, 1); assert.equal(go('ae86', only('turbo'), false, 4, t => ({ gas: t < 2 ? 1 : 0 })).spool, 0); assert.equal(gain('hilux', only('turbo')), 1); assert.equal(go('hilux', only('turbo'), false, 5).v, go('hilux', null, false, 5).v);
});
