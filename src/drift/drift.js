// The drift as numbers. No graphics and no map in here; steer: left is positive.
// The car remembers its drift angle and the keys move that angle, so it holds without counter-steering. It only spins after too long at the maximum angle.
//   h: the way the car travels, b: drift angle (nose left of the way it travels), a = h + b: where the nose points
//   side: 0 grip, 1 drift in a left corner, -1 in a right corner. goal: the angle asked for, b follows it softly
import { CAR } from './cars.js'; import { withParts, gives, gain as gainOf, lagOf } from './power.js';
const { min, max, abs, sign, sin, cos, exp, atan, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), RAD = PI / 180;

export const TUNE = { // what the test page has sliders for
  hold: 0.25,  // s of gas + full steering until the car lets go
  from: 35,    // km/h, slowest gas start
  gain: 70,    // degrees a second that steering adds
  max: 55,     // degrees, never more
  grip: 9.5,   // m/s2, how hard the drifting car turns
  scrub: 11.5, // m/s2, speed lost to the angle (at 90 degrees)
  fade: 2.4,   // s to straighten from 35 degrees after lifting the gas
  swap: 0.9,   // s to swing from a drift to the other side, steering held
  spin: 2,     // s at the maximum angle until the car spins
};
export const SNOW = { snowGrip: 58, snowStop: 45, snowPull: 60, snowScrub: 50 }; // percent of what the asphalt gives: cornering, braking, pull of the engine, speed lost to the angle. Only for a car with c.snow
export const RACE = { // the grip tune, for a car with c.race: fast and on the racing line. Only the handbrake breaks the tail loose, for a short slide
  raceCorner: 12, // m/s2, cornering at low speed
  raceWing: 50,   // percent more cornering and braking at 200 km/h, growing with the square of the speed
  raceStop: 18,   // m/s2, braking at low speed
  racePull: 11,   // m/s2, the hardest pull away
  racePower: 260, // m2/s3, the engine: pull times speed
  raceTop: 270,   // km/h
  raceQuick: 7.5,   // how quickly the steering follows the keys, a little calmer at high speed
};
const STEP = 1 / 120, CUT = 0.1, /* s without pull for a manual shift */ BURN_FROM = 45 / 3.6, DONUT = 2.6, HAND_FROM = 30 / 3.6, SLOW = 32 / 3.6, SLOWEST = 20 / 3.6, TIGHT = 35 * RAD, SMALL = 8 * RAD, LOOSE = 12 * RAD, START = 20 * RAD, START_HAND = 25 * RAD, START_FLICK = 38 * RAD, EDGE = 0.92, LAG = 0.5; // s that b is behind its goal, and the fade needs to build up
const SWAP = 0.97, SPIN_FROM = 25 / 3.6, SPUN = 9; // s a swing takes without help, slowest spin, m/s2 lost while spinning
const GRIP = 11, POWER = 130, PULL = 9, DRAG = 0.0022;

// The settings as one kind of car feels them
// On snow it also starts and keeps a drift at lower speeds (low), because every bend is slower there
const FASTEST = 322; // km/h. The strongest engine with all parts would be faster than the leaderboard believes (FAST in server/check.js)
export const topOf = (kind, parts = null) => min(FASTEST, RACE.raceTop * Math.cbrt(CAR[kind].feel.power * gainOf(kind, parts))); // km/h in the grip tune
// The gears: km/h that each one reaches at the red line. The automatic only changes the sound with them, the manual gearbox (c.manual, c.cog from 0) also the pull
const TOPS = [52, 88, 128, 175], RATIOS = [0.27, 0.41, 0.56, 0.71, 0.87, 1.05]; // RATIOS: six gears for the grip tune, as parts of the top speed
export const gearsOf = c => c.race ? RATIOS.map(r => r * topOf(c.kind, c.parts)) : TOPS;
export const wheelKmh = (c, gas) => abs(c.v) * 3.6 * (1 + c.mix * gas * (0.12 + 0.35 * abs(sin(c.b)))); // the rear wheels spin faster than the road in a drift, more with more angle
export function shift(c, way) { // way: 1 up, -1 down. A gear that would turn the engine far too fast does not go in
  const tops = gearsOf(c), to = c.cog + way; if (!c.manual || c.v < 0 || to < 0 || to >= tops.length || way < 0 && wheelKmh(c, 1) > tops[to] * (c.mix > 0.5 ? 1.2 : 1.1)) return false; c.cog = to; c.cut = CUT * (1 - gives(c.kind, c.parts, 'gearbox', 'boxShift')); return true;
}
// How much of the full pull a manual gear gives: all of it from 60 % of the red line, a little more than the automatic just below the line, nothing on the limiter. In a drift the spinning wheels still push there
function geared(c, x) { const low = c.cog ? clamp(x / 0.6, 0.2, 1) : 1, best = c.race && x > 0.7 ? 1.09 : 1; return c.cut > 0 ? 0 : low * best * max(0.55 * c.mix, clamp((1 - x) / 0.02, 0, 1)); }

export function tuned(kind, snow = false, race = false, parts = null) { const f = withParts(kind, parts), T = TUNE; const on = { hold: T.hold, from: T.from, gain: T.gain * f.gain, max: T.max + f.max, grip: T.grip * f.grip, scrub: T.scrub * f.scrub, fade: T.fade * f.fade, swap: T.swap * f.swap, spin: T.spin * f.spin, snap: f.snap, power: f.power, turn: GRIP, stop: 1, low: 1, pull: PULL, engine: POWER, drag: DRAG, wing: 0, quick: 9, race, turbo: gives(kind, parts, 'turbo', 'turboPower'), lag: lagOf(kind, parts) };
  if (race) Object.assign(on, { hold: Infinity, fade: 0.9, turn: RACE.raceCorner * Math.sqrt(f.grip), stop: RACE.raceStop / 13, pull: RACE.racePull, engine: RACE.racePower, drag: RACE.racePower * CAR[kind].feel.power / (topOf(kind) / 3.6) ** 3, wing: RACE.raceWing / 100 / (200 / 3.6) ** 2, quick: RACE.raceQuick * f.snap }); on.pull *= 1 + gives(kind, parts, 'gearbox', 'boxPull'); if (!snow) return on;
  const g = SNOW.snowGrip / 100, low = Math.sqrt(g); return { ...on, from: on.from * low, grip: on.grip * g, scrub: on.scrub * SNOW.snowScrub / 100, power: on.power * SNOW.snowPull / 100, turn: on.turn * g, stop: on.stop * SNOW.snowStop / 100, low }; }

export function newDrift(x = 0, z = 0, a = 0, v = 0, kind = 'ae86') {
  return { kind, x, y: 0, z, a, h: a, b: 0, turn: 0, goal: 0, side: 0, mix: 0, ease: 0, v, snow: false, race: false, steer: 0, held: 0, pulled: 9, left: 0, press: 0, flick: 0, wait: 0, swing: 0, over: 0, spun: 0, from: 0, still: 0, burn: 0, whirl: 0, manual: false, cog: 0, cut: 0, asked: 0, free: false, parts: null, spool: 0, spec: CAR[kind].spec, // from here: only for the car model, the camera and the marks
    vx: v, vy: 0, r: 0, w: v / CAR[kind].spec.tyre, wheel: 0, brake: 0, push: 0, slip: 0, gear: 1, hit: 0, s: 0, d: 0 };
}

// How well a drift angle turns the car: best near 35 degrees, more angle runs wide
const bite = b => { const q = abs(b) / TIGHT; return sign(b) * (q < 1 ? q * (2 - q) : max(0.4, 1 - 2.2 * (q - 1) ** 2)); };

// Spinning: once around while the speed goes, so it ends standing and looking the way it came along
function spin(c, dt) {
  if (c.v < 0.3) { c.b = c.turn = c.goal = c.side = c.spun = c.mix = c.v = c.press = c.held = c.swing = 0; return; }
  const p = 1 - c.v / c.from, b = c.spun + (sign(c.spun) * 2 * PI - c.spun) * p * p * (3 - 2 * p); c.turn = (b - c.b) / dt; c.b = b;
}

function step(c, k, dt, T) {
  const top = T.max * RAD, gain = T.gain * RAD, soft = r => 1 - exp(-r * dt), full = abs(k.steer) > 0.7, key = full ? sign(k.steer) : 0;
  if (c.spun) spin(c, dt); else {
  // Flick: a short tap away from the corner, then steering into it. press: how long the key is held, flick: the side a flick may start now
  if (key !== sign(c.press)) { const n = abs(c.press); if (n > 0.05 && n < 0.4) { c.flick = -sign(c.press); c.wait = 0.2; } else if (n) c.flick = 0; c.press = 0; } c.press += key * dt; if (key !== c.flick && (c.wait -= dt) <= 0) c.flick = 0;
  // Start: the handbrake (steering may come a moment later), or gas and steering held together
  c.pulled = k.hand ? 0 : c.pulled + dt; c.held = !c.side && k.gas > 0.5 && !k.brake && full && c.v > T.from / 3.6 ? c.held + dt : 0;
  if (!c.side && full) { const hand = c.pulled < 0.25 && c.v > HAND_FROM * T.low; const flick = !T.race && c.flick === key && c.held >= min(0.15, T.hold); if (hand || flick || c.held >= T.hold) { c.side = key; c.goal = key * min(top, flick ? START_FLICK : hand ? START_HAND : START); c.held = c.ease = c.flick = 0; } }
  // The keys move the angle
  const swing = c.side && k.gas && (abs(c.press) > 0.16 && c.press * c.b < 0 || c.swing > 0 && k.steer * c.side > 0 && abs(c.b) < TIGHT); c.swing = clamp(c.swing + (swing ? dt / 0.1 : -dt / 0.2), 0, 1); const quick = 1 + (SWAP / T.swap - 1) * c.swing; // both sides of a swing are quicker, short corrections are not
  if (c.side) {
    const into = k.steer * c.side; let g = c.goal * c.side;
    // Every ending is the same soft fade: gas lifted, too slow, or hardly any angle left. It builds up, so a short slip off the gas costs little, and gas catches it again
    const slow = clamp((SLOW * T.low - c.v) / ((SLOW - SLOWEST) * T.low), 0, 1), want = !k.gas && !k.hand || T.race && !k.hand || (g < SMALL && !into && !k.hand) ? 1 : slow; c.ease = c.ease < want ? min(want, c.ease + dt / 0.4) : max(want, c.ease - dt / 0.1);
    const more = max(into, k.hand && into >= 0 ? 1 : 0) * gain * max(0, 1 - (g / top) ** 2) * (1 - c.ease) * quick, less = max(0, -into) * 1.5 * gain * quick; // the closer to the limit, the slower it grows
    g += (more - less - c.ease * (g * 2.6 / max(0.1, T.fade - LAG) + 4 * RAD)) * dt;
    if (g <= 0 && into < 0 && k.gas && !T.race && c.v > HAND_FROM * T.low) { c.side = -c.side; g = min(top, START); } // swings through to the other side
    else if (g <= 0) { c.side = 0; g = 0; }
    c.goal = c.side * min(g, top);
  }
  // b follows the goal like a damped spring that never swings past it
  const nose = T.race && !c.side ? c.steer * 3 * RAD * min(1, abs(c.v) / 20) : 0; // on the limit of its grip the nose points a little into the corner
  const K = 7 * T.snap * quick; c.turn += (K * K * (c.goal + nose - c.b) - 2 * K * c.turn) * dt; c.b += c.turn * dt; if (abs(c.b) > top) { c.b = sign(c.b) * top; c.turn = 0; }
    // Too long at the limit and the tail comes around. A little less angle in time saves it
    c.over = max(0, c.over + (c.side && abs(c.b) > EDGE * top && c.v > SPIN_FROM * T.low ? dt : -2 * dt)); if (c.over > T.spin) { c.spun = c.b; c.from = c.v; c.over = 0; }
  }
  const loose = min(1, abs(c.goal) / LOOSE); c.mix += (loose - c.mix) * soft(loose > c.mix ? 9 : 4.5); c.steer += (k.steer - c.steer) * soft(T.race ? T.quick / (1 + abs(c.v) / 80) : 9);
  // Which way it travels: steered with grip, by its angle in a drift
  const out = c.steer * c.b < 0 ? 1 - min(1, abs(c.b) / LOOSE) : 1; // counter-steering straightens the car first and turns it the other way only after that
  const v = abs(c.v), air = 1 + T.wing * v * v, busy = T.race ? min(0.8, k.brake ? 1 : abs(c.push) / (13 * T.stop * air)) : 0, hold = T.turn * air * Math.sqrt(1 - busy * busy); // race: the wing presses the car down, and tyres that brake or pull hard have less left for the corner
  const going = c.spun ? max(0, 1 - 4 * (1 - v / c.from)) : 1, steered = out * c.steer * sign(c.v) * min(v * 0.25, hold / max(v, 1)), slid = going * T.grip * bite(c.spun || c.b) * v / (v * v + 9), round = steered + (slid - steered) * c.mix;
  if (!c.spun) c.h -= c.turn * dt * (1 - min(1, v / 3)); // almost standing: the angle goes away without turning the car on the spot
  c.h += round * dt; c.a = c.h + c.b; c.r = round + c.turn;
  // Speed
  // Burnout: gas and brake together, slow and not drifting. The front brakes hold the car, the rear wheels only spin (burn: 0 to 1). Faster than that the brakes slow it down first
  c.burn = clamp(c.burn + (k.gas && k.brake && !k.hand && !c.side && !c.spun && v < BURN_FROM ? dt / 0.3 : -dt / 0.25), 0, 1);
  // Donut: steering in a standing burnout swings the tail around the front wheels, which stay where they are (whirl: radians a second)
  c.whirl += (c.steer * c.burn * DONUT * max(0, 1 - v / 3) - c.whirl) * soft(4); const front = c.spec.base - c.spec.rear, was = c.a; c.h += c.whirl * dt; c.a = c.h + c.b; c.x -= front * (sin(c.a) - sin(was)); c.z -= front * (cos(c.a) - cos(was));
  if (T.turbo) c.spool = clamp(c.spool + (k.gas ? dt / T.lag : -dt / 0.35), 0, 1); // a turbo from the shop needs a moment
  let push = k.gas * T.power * (1 + T.turbo * c.spool) * min(T.pull, T.engine / max(v, 1)); if (T.race && k.brake || v > FASTEST / 3.6) push = 0; let drag = 0; if (c.manual) { c.cut = max(0, c.cut - dt); if (v < 0.3) c.cog = 0; /* standing: first gear by itself */ const x = wheelKmh(c, k.gas) / T.tops[c.cog]; if (c.v >= 0) push *= geared(c, x); drag = k.gas ? 0 : 2.5 * min(x, 1.2) ** 2 * (1 - c.mix); /* a low gear brakes when the gas is lifted */ } if (c.v < 0 && k.gas) push = 14;
  c.still = k.hand && !c.side ? c.still + dt : 0; const bitten = k.hand ? min(clamp((v - SLOWEST) / (HAND_FROM - SLOWEST), 0, 1), clamp((0.45 - c.still) / 0.2, 0, 1)) : 1; c.free = !!c.spun || bitten < 0.5 || c.burn > 0.5; // slow, or held without drifting: the handbrake wins and the gas only revs the engine
  const back = k.brake && !k.gas && c.v <= 0.3; if (back) push -= c.v > -7 ? 5 * k.brake : 0; push *= c.spun ? 0 : bitten * (1 - c.burn);
  const slow = c.spun ? SPUN * T.stop : ((back ? 0 : k.brake * 13) * air + (k.hand ? 5 : 0)) * T.stop + T.scrub * sin(abs(c.b)) + T.drag * v * v + drag + (k.gas || back ? 0 : 1.2);
  c.v += push * dt; c.v -= sign(c.v) * min(abs(c.v), slow * dt);
  c.x += sin(c.h) * c.v * dt; c.z += cos(c.h) * c.v * dt;
  // What you see
  c.vx = c.v * cos(c.b); c.vy = -c.v * sin(c.b); c.push = push; c.brake = back && !k.gas ? 0 : k.brake; /* S alone at a standstill drives backwards. With gas too it holds the car, so the light stays on */ c.gear = c.v < -0.1 ? -1 : 1; c.slip = max(v * abs(sin(c.b)), 11 * c.burn);
  const wheel = clamp((1 - c.mix) * atan(c.steer * min(0.25, hold / max(v * v, 1)) * c.spec.base) + c.mix * (0.12 * c.steer - (c.spun ? sin(c.b) : c.b)), -0.75, 0.75); c.wheel += (wheel - c.wheel) * soft(14);
  c.w = k.hand || c.spun ? 0 : c.v / c.spec.tyre * (1 + 0.5 * c.mix * k.gas) + 70 * c.burn;
}

export function runDrift(c, keys, seconds) { // always the same small steps, so every screen drives the same
  const way = (keys.up ? 1 : 0) - (keys.down ? 1 : 0); if (way && way !== c.asked) shift(c, way); c.asked = way; // once for each press, however often this is called with it
  const T = tuned(c.kind, c.snow, c.race, c.parts); T.tops = gearsOf(c); for (c.left += min(seconds, 0.1); c.left >= STEP; c.left -= STEP) step(c, keys, STEP, T);
}
