// Simple computer drivers that only press keys, like a player.
import fs from 'node:fs'; import { makeRoad } from '../src/rules/road.js'; import { step, speed, angle, STEP } from '../src/rules/car.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
export const road = makeRoad(J('road.json'), J('heights.json')), none = () => ({ gas: 0, brake: 0, steer: 0, hand: false, up: false, down: false, kick: false });
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), key = (v, dead) => v > dead ? 1 : v < -dead ? -1 : 0;
export function calm(c, grip = 7.5) { // follows the road without sliding
  const k = none(), v = speed(c), look = 5 + v * 0.55, p = road.point(Math.min(road.length - 3, c.s + look), 0), want = Math.atan2(p[0] - c.x, p[2] - c.z), off = wrap(want - c.a);
  k.steer = key(off - c.r * 0.12 - c.steer * 0.06, 0.05); let most = 40; for (let q = 0; q < 90; q += 4) most = Math.min(most, Math.sqrt(grip / Math.max(1e-3, Math.abs(road.bendAt(c.s + q))) + 2 * 6 * q)); if (v > most) k.brake = 1; else if (v < most - 1) k.gas = 1; return k;
}
export const flat = { ...road, slope: () => 0, dir: () => [0, 1], val: () => 0, height: () => 0, find: () => ({ s: 0, d: 0 }), hold: () => null, point: () => [0, 0, 0] }; // an endless flat place
export function circle(c, want, st, { late = 0.16, feel = 0.22, counter = true } = {}) { // holds a slide to the left like a person: sees late, decides ten times a second, keys only
  st.t = (st.t ?? 0) + STEP; const k = none(), seen = st.seen ??= []; seen.push(angle(c)); if (seen.length > late / STEP + 24) seen.shift();
  if (st.t < st.go) return { ...k, gas: 1 }; if (st.t < st.go + 0.6) return { ...k, steer: 1, hand: st.t > st.go + 0.12 };
  if (!counter) return { ...k, steer: 1, gas: 1 };
  if (!(st.next > st.t)) { st.next = st.t + 0.1; const b = seen[0 + 24] ?? angle(c), rate = (b - seen[0]) / (24 * STEP), e = b + rate * feel - want; st.key = key(-e, 0.09); st.gas = e < 0.16 ? 1 : 0; }
  return { ...k, steer: st.key, gas: st.gas };
}
// A beginner: brakes, taps handbrake or brake with the key into the corner, then holds the throttle. Never counter-steers on purpose
export function beginner(c, st, how, slow = 12.5) { const k = none(), v = speed(c); st.t = (st.t ?? 0) + STEP; let tight = 0, dist = 99; for (let q = 0; q < 40; q += 2) { const b = road.bendAt(c.s + q); if (Math.abs(b) > 1 / 24 && !tight) { tight = Math.sign(b); dist = q; } }
  if (!st.on) { const n = calm(c, 11); if (tight) { n.brake = v > slow + dist * 0.33 ? 1 : 0; n.gas = n.brake ? 0 : 1; } if (tight && dist < 6 && v > 7.5) { st.on = tight; st.from = st.t; } return n; }
  const o = st.on, e = st.t - st.from; if (how === 'hand' ? e < 0.25 : e < 0.2) return how === 'hand' ? { ...k, steer: o, hand: true, gas: 1 } : { ...k, brake: 1, steer: o };
  let left = 0; for (let q = 0; q < 14; q += 2) if (road.bendAt(c.s + q) * o > 1 / 30) left++; if (left < 2 || v < 4) { st.on = 0; return calm(c); }
  if (!(st.next > st.t)) { st.next = st.t + 0.25; const p = road.point(c.s + 8, 0), way = Math.atan2(p[0] - c.x, p[2] - c.z), go = c.a - angle(c), turn = Math.atan2(Math.sin(way - go), Math.cos(way - go)) * o; st.key = turn > 0.12 ? o : turn < -0.12 ? -o : 0; st.gas = v < slow + 1.5 ? 1 : 0; } return { ...k, steer: st.key, gas: st.gas }; }
export { step, speed, angle, STEP };
