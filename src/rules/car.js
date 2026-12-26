// How a car drives. No graphics in here: keys go in, numbers come out.
// Two ways to drive that flow into each other (c.drift, 0 to 1). Gripping: the rear never lets go by itself, also at full throttle.
// Sliding, on purpose (handbrake or clutch kick with steering, or arrow and throttle held in a corner): the front wheels steer into the slide by themselves and hold an angle, the keys make it bigger or smaller.
// Everything acts through the tyres. Ideas from Marco Monster's car physics, and drift grip and drift hold from vehicle-fundamentals.prototypeeverything.com (MIT-0).
// x east, z south, a: where the nose points, forward is (sin a, cos a). vx forward, vy to the left, r turning speed, all positive to the left.
export const CARS = {
  ae86: { name: 'Suzume 1600', mass: 940, base: 2.40, front: 0.53, tall: 0.46, spin: 1350, torque: 196, peak: 5600, red: 7700, idle: 900, gears: [3.587, 2.022, 1.384, 1.0, 0.861], final: 4.3, tyre: 0.30, grip: 1.6, lock: 0.70, drag: 0.42, angle: 1, pace: 14.6 },
  r34: { name: 'Raijin GT', mass: 1560, base: 2.665, front: 0.55, tall: 0.48, spin: 2100, torque: 392, peak: 4600, red: 8000, idle: 950, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], final: 3.545, tyre: 0.33, grip: 1.65, lock: 0.63, drag: 0.55, angle: 0.92, pace: 15.4 },
};
export const TUNE = { catch: 0.7, angle: 1, grip: 1 }; // how strongly the car counter-steers by itself (0 to 1), how sideways it goes, how much the tyres hold

export const STEP = 1 / 240;
const G = 9.81, { abs, max, min, sin, cos, tan, tanh, asin, atan2, hypot, sign, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), near = (v, to, by) => v < to ? min(to, v + by) : max(to, v - by);
const ALONG = 0.11, ACROSS = 0.15; // slip where a tyre holds best (share of speed; angle)
const bite = p => p < 1 ? sin(p * PI / 2) : 1, mix = (a, b, t) => a + (b - a) * t;

export function newCar(kind, road, s = 30, d = 14, turn = 0) {
  const p = road.point(s, d), t = road.dir(s);
  return { kind, spec: CARS[kind], x: p[0], y: p[1], z: p[2], a: atan2(t[0], t[1]) + turn, vx: 0, vy: 0, r: 0, steer: 0, wheel: 0, gas: 0, brake: 0, w: 0, gear: 1, rpm: 900, wait: 0, kick: 0, push: 0, s, d, manual: false, hit: 0, scrape: 0, slip: 0, slipF: 0, refused: 0, limit: false, still: 0, ax: 0, ay: 0, drift: 0, since: 9, pull: 0, go: 0, load: 0, hold: 0, touch: 0, nx: 0, nz: 0 };
}
export const speed = c => hypot(c.vx, c.vy), angle = c => c.vx > 2 ? atan2(-c.vy, c.vx) : 0; // angle: positive when the nose points left of the way the car goes
const ratio = (c, g) => (g < 0 ? -c.spec.gears[0] : g ? c.spec.gears[g - 1] : 0) * c.spec.final;
const power = (k, rpm) => { const q = rpm / k.peak; return k.torque * (rpm > k.peak ? 1 - 0.42 * (q - 1) ** 2 - 0.12 * (q - 1) : 1 - 0.5 * (1 - q) ** 2); };

export function shift(c, by) { // manual: one gear up or down. Says no when the engine would turn too fast
  const k = c.spec, to = c.gear + by || by; if (c.wait > 0.05 || to > k.gears.length || to < -1) return false;
  if (to === -1 && c.vx > 2 || to === 1 && c.gear === -1 && c.vx < -2 || to > 0 && c.vx / k.tyre * ratio(c, to) * 9.549 > k.red * 1.04) { c.refused = 0.25; return false; }
  c.gear = to; c.wait = 0.18; return true;
}

// keys: { gas, brake, steer (-1..1, left is positive), hand, up, down, kick }; up, down and kick are true once for each press
export function step(c, keys, road, dt = STEP) {
  const k = c.spec, v = hypot(c.vx, c.vy), L = k.base, b1 = L * (1 - k.front), b2 = L * k.front, m = k.mass, R = k.tyre;
  // 1. keys turn into feet and hands: quick, but not at once
  let gas = keys.gas, brake = keys.brake;
  if (!c.manual) { if (c.gear < 0) { [gas, brake] = [brake, gas]; if (brake && c.vx > -0.6) { c.gear = 1; c.wait = 0.12; } } else if (brake && !gas && c.vx < 0.6 && v < 1) { c.gear = -1; c.wait = 0.12; } }
  c.gas = near(c.gas, gas, dt * (gas > c.gas ? 6 : 9)); c.brake = near(c.brake, brake, dt * (brake > c.brake ? 7 : 12));
  const to = keys.steer; c.steer = near(c.steer, to, dt * (to === 0 ? 6 : to * c.steer < 0 ? 9 : 5.5) * (v > 25 ? 0.75 : 1));
  if (c.manual) { if (keys.up) shift(c, 1); if (keys.down) shift(c, -1); } if (keys.kick) c.kick = 0.22;
  for (const t of ['wait', 'kick', 'refused', 'hit', 'touch', 'pull', 'go']) c[t] = max(0, c[t] - dt * (t === 'hit' ? 2 : 1));

  // 2. is this a slide on purpose, and how far sideways should it go? beta: angle of the nose to the way the car goes
  const beta = angle(c), o = sign(beta) || 1, into = c.steer * o, free = c.s < 74 && c.d > 5, bend = road.bendAt(c.s + v * 0.35), same = free || bend * o > 1 / 70, slope = road.slope(c.s), lane = road.dir(c.s);
  if (keys.hand || c.kick > 0) c.pull = 0.6; // a tap is remembered, so it does not matter whether Space or the arrow comes first
  c.load = keys.steer && c.gas > 0.6 && !keys.brake && c.vx > 6 && c.steer * keys.steer > 0.8 && (free || bend * keys.steer > 1 / 90) ? c.load + dt : 0; // the throttle and the arrow held in a corner also break the rear loose
  if (c.vx > 5 && (c.pull > 0 && keys.steer || c.load > 0.15) && c.drift < 0.5) { c.go = 0.45; c.pull = 0; }
  const ask = c.vx > 4.5 && (c.go > 0 || keys.hand && keys.steer); c.since += dt; if (ask) c.since = 0; if (ask || c.drift > 0.4 && abs(beta) > 0.16) c.drift = min(1, c.drift + dt * 7);
  else if (c.vx < 4.5) c.drift = max(0, c.drift - dt * 5); else if (abs(beta) < 0.13 && c.since > 0.45 && !(same && c.gas > 0.3 && abs(beta) > 0.03)) c.drift = max(0, c.drift - dt * (free || bend * c.steer > 1 / 60 ? 1.5 : 5)); // straight again: the tyres hold again, unless the next corner is already there
  c.hold = near(c.hold, c.gas > 0.3 && (into > 0.2 || same) ? 1 : 0, dt * (into > 0.2 ? 6 : 3)); // the throttle keeps a slide alive in a corner, and lets it end on a straight
  const A = k.angle * TUNE.angle * (1 - 0.35 * clamp((v - 16) / 12, 0, 1)), G1 = 0.6 + 0.4 * c.gas; let aim = A * (0.34 * c.steer * G1 + 0.34 * c.hold * tanh(beta / 0.06) + (keys.hand ? 0.14 * keys.steer : 0)); if (into < 0 && same && c.gas > 0.3) aim = o * max(o * aim, 0.2 * A); else if (into < 0 && !free && bend * c.steer < 1 / 60 && !keys.hand && c.kick <= 0) aim = 0; // counter-steering in the corner makes the slide small, it does not throw the car to the other side. After the corner it only straightens the car. Before a corner to the other side it links the slides
  const d = c.drift;

  // 3. engine, gears, rear wheels. The wheels spin a little more than the road in a slide, less with the handbrake
  const i = ratio(c, c.gear), turn = abs(c.w * i) * 9.549, launch = c.gas > 0.05 ? k.idle + 2600 * c.gas : k.idle, on = c.wait <= 0;
  c.rpm = near(c.rpm, max(on ? turn : c.w * i * 9.549, launch), dt * (c.wait > 0 || !c.gear ? 9000 : 40000)); c.limit = turn > k.red;
  let push = 0; if (on) push = ((c.limit ? 0 : power(k, clamp(max(turn, launch), 0, k.red)) * c.gas) - k.torque * 0.15 * (1 - c.gas) * (1 - c.brake) * min(1, turn / k.red * 1.6) * (turn > k.idle ? 1 : 0)) * i * 0.9 / R;

  // 4. rear tyres. Gripping: holding sideways comes first, the throttle only gets what is left, so no slide at the corner exit. Sliding: they push and still hold
  const mu = k.grip * TUNE.grip, Nf = m * G * b2 / L, Nr = m * G * b1 / L, capF = mu * Nf * 1.15, capR = mu * Nr * 1.1, sideR = c.vy - b2 * c.r, slipR = sideR / max(abs(c.vx), 3.5) / ACROSS, holdR = bite(abs(slipR)), left = Math.sqrt(max(0.04, 1 - holdR * holdR));
  const fast = free ? 0 : Math.sqrt(mu * G * 0.85 / max(abs(bend), 1e-3)), pace = max(k.pace, min(32, fast * 0.92)), keep = min(into > 0 ? mix(max(20, pace), pace, into) : mix(max(20, pace), 32, -into), free ? 99 : max(k.pace * 0.92, fast)), boost = c.gas * d * capR * 0.75 * clamp((keep - v) / 3, 0, 1); // in a slide the throttle keeps a good speed
  const Fx = keys.hand ? 0 : clamp((push > 0 ? push * mix(1, clamp(1 - (v - keep) / 3, 0.25, 1), d) : push) + boost, -capR * 0.3, capR * mix(left, 0.8 + 0.5 * clamp((keep - v) / 3, 0, 1), d));
  const HAND = 0.55, wish = mu * G * (0.6 + 0.35 * into), most = mu * G * 0.95, edge = clamp(c.d * o / (road.halfAt(c.s) - 2.4), -1, 1), pull = free ? wish : clamp(mix(wish, bend * o * v * v, into < 0 ? 0.25 : HAND) - most * edge * abs(edge) * (edge > 0 ? 0.1 + 0.8 * max(0, into) : 0.6), 0, most); // how hard the slide turns: the keys decide, the road helps a little
  const slack = clamp((m * pull - Fx * abs(sin(beta))) / ((1 + b2 / b1) * max(0.4, cos(beta)) * capR), 0.12, 1), Fyr = -sign(slipR) * capR * holdR * mix(1, slack, d) * (keys.hand ? 0.6 : 1);

  // 5. front wheels: worked out backwards. Which turning speed do we want, which side force makes it, which wheel angle gives that force
  const sa = sin(c.a), ca = cos(c.a), gx = -G * slope * lane[0] + G * (abs(c.d) < 12 ? road.val(road.tilt, c.s) : 0) * lane[1], gz = -G * slope * lane[1] - G * (abs(c.d) < 12 ? road.val(road.tilt, c.s) : 0) * lane[0];
  const path = v > 2 ? (c.ay * c.vx - c.ax * c.vy) / (v * v) : 0, gripR = c.steer * min(c.vx * tan(k.lock) / L, mu * G * 0.96 / max(v, 1)) - 4 * (abs(beta) > 0.14 ? beta - 0.14 * o : 0), slideR = clamp(path + (2 + 3 * TUNE.catch) * (aim - beta), -2.8, 2.8);
  const wantR = mix(gripR, slideR, d), M = k.spin * (wantR - c.r) * 9, need = clamp((M + b2 * Fyr) / b1, -capF * 0.99, capF * 0.99), sideF = c.vy + b1 * c.r, fall = c.vx > 1 ? atan2(sideF, c.vx) : 0, easy = clamp((v - 3) / 3, 0, 1);
  const wheel = clamp(mix(c.steer * k.lock, fall + sign(need) * asin(abs(need) / capF) * 2 / PI * ACROSS, easy), -mix(k.lock, 1, d), mix(k.lock, 1, d)); c.wheel += (wheel - c.wheel) * min(1, dt * 26);
  const slipF = (c.wheel - fall) / ACROSS, Ff = c.vx > 1 ? capF * bite(abs(slipF)) * sign(slipF) * easy : 0, Fxf = -Ff * sin(c.wheel) * 0.4, Fyf = Ff; // the front drags only a little, so a slide keeps its speed

  // 6. slope, air, and the sum of it all
  const roll = m * (0.13 + (keys.hand ? 3.2 : 0)) * min(1, v) / max(v, 0.01), ax = (Fx + Fxf - (k.drag * v + roll) * c.vx) / m + gx * sa + gz * ca, ay = (Fyr + Fyf - (k.drag * v + roll) * c.vy) / m + gx * ca - gz * sa; c.ax = ax; c.ay = ay;
  c.push += (ax - c.push) * min(1, dt * 9); c.vx += dt * (ax + c.r * c.vy); c.vy += dt * (ay - c.r * c.vx);
  const got = b1 * Fyf - b2 * Fyr, extra = clamp((M - got) * 0.5 * TUNE.catch, -k.spin * 5, k.spin * 5) * d * easy; c.r += dt * (got + extra) / k.spin; // a small hidden hand where the front tyres are not enough
  if (c.brake) { const slower = max(0, 1 - dt * 11 * c.brake / max(v, 0.05)); c.vx *= slower; c.vy *= slower; c.w *= slower; } // the foot brake only makes the car slower: same direction, no weight moved, no grip lost
  const spin = keys.hand && c.vx > 3 ? 0.5 : 1 + d * (0.1 + 0.4 * c.gas) + (Fx > 0 && push > capR ? 0.12 : 0); c.w += (c.vx / R * spin - c.w) * min(1, dt * 14);
  c.slipF = abs(slipF); c.slip = hypot(slipR, (c.w * R - c.vx) / max(abs(c.vx), 3.5) / ALONG);
  if (v < 5) { const q = min(1, dt * 14 * clamp((5 - v) / 3, 0, 1)), rk = c.vx * tan(c.wheel) / L; c.r += (rk - c.r) * q; c.vy += (rk * b2 - c.vy) * q; } // walking pace: simple steering
  if (v < 0.25 && !c.gas && (c.brake || abs(slope) < 0.2)) { c.vx *= 1 - dt * 12; c.vy *= 1 - dt * 12; c.r *= 1 - dt * 12; if (c.brake || keys.hand || v < 0.1) { c.vx = c.vy = c.r = 0; c.w = 0; } }

  // 7. automatic gears
  if (!c.manual && c.gear > 0 && on && !keys.hand) { const down = c.gear > 1 && c.w * ratio(c, c.gear - 1) * 9.549;
    if (turn > k.red * 0.94 && c.gear < k.gears.length) { c.gear++; c.wait = 0.16; } else if (c.gear > 1 && down < k.red * (c.gear === 2 ? 0.3 : c.gas > 0.5 ? 0.72 : 0.62)) { c.gear--; c.wait = 0.15; } }

  // 8. move, find the place on the road, stay inside the borders
  if (c.touch > 0 && v < 7 && keys.gas && -(sa * c.nx + ca * c.nz) > 0.15) c.a += dt * 1.1 * (keys.steer || sign(c.nx * ca - c.nz * sa) || 1); // nose in the wall: throttle and steering turn it free
  const nsa = sin(c.a += dt * c.r), nca = cos(c.a); let wx = c.vx * nsa + c.vy * nca, wz = c.vx * nca - c.vy * nsa; c.x += dt * wx; c.z += dt * wz;
  let at = road.find(c.x, c.z, c.s); const t = road.dir(at.s), lie = abs(nsa * t[1] - nca * t[0]), h = road.hold(at.s, at.d, 0.92 + 1.25 * lie); c.scrape = 0;
  if (h) {
    let nx = (h.d - at.d) * t[1] + (h.s - at.s) * t[0], nz = -(h.d - at.d) * t[0] + (h.s - at.s) * t[1]; c.x += nx; c.z += nz; const l = hypot(nx, nz) || 1; nx /= l; nz /= l; at = h; // only pushed out, never put on a point of the road: that would pin the car there
    c.touch = 0.2; c.drift *= 1 - min(1, dt * 6); c.nx = nx; c.nz = nz;
    const into = -(wx * nx + wz * nz); if (into > 0) { const all = hypot(wx, wz), hard = into / max(all, 0.1); if (into > 1.2) { c.hit = min(1, max(c.hit, into / 12)); }
      let tx = wx + nx * into, tz = wz + nz * into; const keep = into > 1.2 ? 1 - 0.5 * hard * hard : 1; tx *= keep; tz *= keep; const m = hypot(tx, tz); if (m > 1) { const loss = min(m, dt * 2.5) / m; tx -= tx * loss; tz -= tz * loss; c.scrape = 1; }
      wx = tx + nx * into * 0.12; wz = tz + nz * into * 0.12; c.vx = wx * nsa + wz * nca; c.vy = wx * nca - wz * nsa;
      const line = m > 1 ? atan2(tx, tz) : c.a; let off = (c.a - line) % (2 * PI); off = off > PI ? off - 2 * PI : off < -PI ? off + 2 * PI : off; if (abs(off) < 1.2) c.r -= off * min(1, into * 0.25) * (into > 1.2 ? 1.6 : 0.05); }
  }
  c.s = at.s; c.d = at.d; c.y = road.height(c.s, c.d); c.still = v < 0.6 && keys.gas ? c.still + dt : 0;
  return c;
}
export function putBack(c, road, s = c.s) { const d = s > 18 && s < 70 && c.d > 6 ? c.d : 0, n = newCar(c.kind, road, clamp(s, 6, road.length - 12), d); n.manual = c.manual; return Object.assign(c, n); }
// Real time in, even steps out, so the car drives the same on every screen. Presses count once.
export function run(c, keys, road, seconds) {
  c.left = min((c.left || 0) + seconds, 0.1); let k = keys;
  while (c.left >= STEP) { c.left -= STEP; step(c, k, road); if (k.up || k.down || k.kick) k = { ...k, up: false, down: false, kick: false }; }
  return k !== keys || !(keys.up || keys.down || keys.kick); // false: too little time went by, so ask again with the same presses
}
