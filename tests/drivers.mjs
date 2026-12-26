// Simple computer drivers that only press keys, like a player.
import fs from 'node:fs'; import { makeRoad } from '../src/rules/road.js'; import { step, speed, angle, STEP } from '../src/rules/car.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
export const road = makeRoad(J('road.json'), J('heights.json')), none = () => ({ gas: 0, brake: 0, steer: 0, hand: false, up: false, down: false });
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), key = (v, dead) => v > dead ? 1 : v < -dead ? -1 : 0;
export function calm(c, grip = 7.5) { // follows the road without sliding
  const k = none(), v = speed(c), look = 5 + v * 0.55, p = road.point(Math.min(road.length - 3, c.s + look), 0), want = Math.atan2(p[0] - c.x, p[2] - c.z), off = wrap(want - c.a);
  k.steer = key(off - c.r * 0.12 - c.steer * 0.06, 0.05); let most = 40; for (let q = 0; q < 90; q += 4) most = Math.min(most, Math.sqrt(grip / Math.max(1e-3, Math.abs(road.bendAt(c.s + q))) + 2 * 6 * q)); if (v > most) k.brake = 1; else if (v < most - 1) k.gas = 1; return k;
}
export const flat = { ...road, slope: () => 0, dir: () => [0, 1], val: () => 0, height: () => 0, find: () => ({ s: 0, d: 0 }), hold: () => null, point: () => [0, 0, 0] }; // an endless flat place
export { step, speed, angle, STEP };
