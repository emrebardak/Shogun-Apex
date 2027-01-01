// The run of the day: the same road, car, season and sky for everybody. The date alone decides, so the game and the server find the same without asking each other.
import { CAR } from '../drift/cars.js'; import { RULES } from './board.js';
const ROADS = [['haruna', 'upper', 'Upper half'], ['ring', 'three', 'Three laps'], ['haruna', 'lower', 'Lower half']], SKIES = ['sunset', 'night', 'rain'], CARS = Object.keys(CAR).filter(k => !CAR[k].out), HEAD = `day${RULES}-`, NAME = /^\d{4}-\d\d-\d\d$/; // map, run and its name in the menu. Only runs that are ranked by points
export const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10); // it changes at midnight UTC, 3 in the morning in Turkey
export const until = (now = Date.now()) => new Date((Math.floor(now / 864e5) + 1) * 864e5);
export const accepted = (day, now = Date.now()) => day === today(now) || day === today(now - 36e5); // a run may begin before midnight and end after it
export const dayBoard = day => HEAD + day, isDayBoard = v => typeof v === 'string' && v.startsWith(HEAD) && NAME.test(v.slice(HEAD.length));
export function daily(day) {
  const cars = CARS.filter(k => !(CAR[k].from > day)); // a new car joins on its day (from), so it does not change the car of a running one
  const n = Math.floor(Date.parse(day) / 864e5), [map, run, name] = ROADS[n % 3], theme = (Math.imul(n, 2654435761) >>> 0) % 6; // the car moves on by one or two each day, so it is never the same twice in a row
  return { day, map, run, name, kind: cars[(n + Math.floor(n / 3)) % cars.length], snow: theme > 2, sky: SKIES[theme % 3] };
}
