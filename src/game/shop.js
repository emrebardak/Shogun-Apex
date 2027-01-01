// Coins, and the power parts they buy. No graphics in here. Everything stands in the player's browser, so coins only buy things on this device.
import { CAR } from '../drift/cars.js'; import { KITS, POWER, ENGINES } from '../drift/power.js';
const w = s => s, { floor, max, min, round } = Math; // w marks a text for the language test
export const PRICE = [0, 300, 900, 2500], MEDAL = [100, 200, 300], DAY = 200, RECORD = 100, MOST = 600; // PRICE: for each step of a part. The engines have their own. MOST: the most that driving alone pays for one run

// What a run pays, as rows of a name and coins. km: only for a finished run with the grip tune. from, to: the medal before and after, -1 is none
export function earn({ points = 0, km = 0, free = false, race = false, best = false, from = -1, to = -1, day = false }) {
  const drove = min(MOST, race ? round(km * 40) : floor(points / (free ? 100 : 60))), won = MEDAL.reduce((n, v, i) => n + (i > from && i <= to ? v : 0), 0);
  return [[race ? w('Drive') : w('Drift'), drove], [w('New best'), race && best ? RECORD : 0], [w('New medal'), won], [w('Run of the day'), day ? DAY : 0]].filter(([, n]) => n > 0);
}

const all = k => k === 'engine' ? Object.keys(ENGINES) : [1, 2, 3], SLOTS = [...Object.keys(KITS), 'engine']; export const priceOf = (k, n) => !all(k).includes(n) ? 0 : k === 'engine' ? ENGINES[n].price : PRICE[n]; // all: what can be bought for a place in the car

export function makeShop({ keep, kept }) {
  const whole = v => Number.isSafeInteger(+v) && +v > 0 ? +v : 0, cars = {}; let coins = whole(kept('coins'));
  const has = (kind, k) => SLOTS.includes(k) && !(k === 'turbo' && CAR[kind].turbo === false);
  const car = kind => cars[kind] ??= (() => { let q; try { q = JSON.parse(kept('power-' + kind)); } catch {} const own = {}, on = {}; for (const k of SLOTS) { const o = q?.own?.[k]; own[k] = has(kind, k) && Array.isArray(o) ? all(k).filter(n => o.includes(n)) : []; on[k] = own[k].includes(q?.on?.[k]) ? q.on[k] : 0; } return { own, on, tuned: q?.tuned === true }; })(), save = kind => keep('power-' + kind, JSON.stringify(cars[kind]));
  const api = {
    get coins() { return coins; }, has, pay(n) { coins += whole(n); keep('coins', coins); },
    owns: (kind, k, n) => car(kind).own[k].includes(n), on: (kind, k) => car(kind).on[k], parts: kind => car(kind).on,
    fitted(kind) { const { on, tuned } = car(kind); return tuned && Object.values(on).some(Boolean) ? { ...on } : null; }, // the parts it drives with. null: an original car
    setup(kind, tuned) { car(kind).tuned = tuned; save(kind); },
    fit(kind, k, n) { if (n && !api.owns(kind, k, n)) return false; car(kind).on[k] = n; if (n) car(kind).tuned = true; save(kind); return true; },
    buy(kind, k, n) { if (!has(kind, k) || !priceOf(k, n) || api.owns(kind, k, n) || coins < priceOf(k, n)) return false; coins -= priceOf(k, n); keep('coins', coins); car(kind).own[k].push(n); return api.fit(kind, k, n); },
  }; return api;
}

// What a step does, for the garage: a text with numbers to put in
const part = (n, k) => max(1, round(POWER[k] * n / 3));
export const does = { exhaust: n => [w('{a}% more power'), part(n, 'exhaustPower')], turbo: n => [w('{a}% more power, but it needs a moment of gas'), part(n, 'turboPower')], tyres: n => [w('{a}% more grip, but {b}° less angle'), part(n, 'tyreGrip'), part(n, 'tyreAngle')], gearbox: n => [w('Pulls away {a}% harder, and manual gears go in faster'), part(n, 'boxPull')], weight: n => [w('Turns in {a}% quicker, but spins {b}% sooner'), part(n, 'lightTurn'), part(n, 'lightSpin')] };
