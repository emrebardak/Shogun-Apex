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
// The easy player: sees a quarter of a second late, decides four times a second, arrow and throttle only. Taps the handbrake at tight corners. Never counter-steers to catch the car.
export function easy(c, st, { slow = 14.5, pull = 0.25 } = {}) { const k = none(), v = speed(c); st.t = (st.t ?? 0) + STEP; let tight = 0, dist = 99; for (let q = 0; q < 60; q += 2) { const b = road.bendAt(c.s + q); if (Math.abs(b) > 1 / 24 && !tight) { tight = Math.sign(b); dist = q; } }
  if (!st.on) { const n = calm(c, 11); if (tight) { n.brake = v * v > slow * slow + 2 * 8 * dist ? 1 : 0; n.gas = n.brake ? 0 : 1; } if (tight && dist < 5) { st.on = tight; st.from = st.t; st.next = 0; } return n; }
  const o = st.on; if (st.t - st.from < pull) return { ...k, steer: o, hand: true, gas: 1 };
  let left = 0; for (let q = 0; q < 12; q += 2) if (road.bendAt(c.s + q) * o > 1 / 34) left++; if (left < 2) { st.on = 0; return calm(c); }
  if (!(st.next > st.t)) { st.next = st.t + 0.25; const p = road.point(c.s + 9, 0), way = Math.atan2(p[0] - c.x, p[2] - c.z), turn = wrap(way - (c.a - angle(c))) * o; st.want = st.plan ?? 1; st.plan = turn > 0.1 ? o : turn < -0.2 ? -o : 0; } return { ...k, steer: st.want, gas: 1 }; }
export { step, speed, angle, STEP };
