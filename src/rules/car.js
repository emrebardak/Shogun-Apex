// How a car drives. No graphics in here: keys go in, numbers come out.
// Two layers. Below: the two axles each have one tyre force that depends on how much they slide (after Marco Monster's paper and github.com/spacejack/carphysics2d, MIT).
// x east, z south, a: where the nose points, forward is (sin a, cos a). vx forward, vy to the left, r turning speed, all positive to the left.
export const CARS = {
  ae86: { name: 'Suzume 1600', mass: 940, base: 2.40, front: 0.53, tall: 0.46, spin: 1350, torque: 196, peak: 5600, red: 7700, idle: 900, gears: [3.587, 2.022, 1.384, 1.0, 0.861], final: 4.3, tyre: 0.30, grip: [1.06, 1.0], lock: 0.70, drag: 0.42, awd: 0, swing: 5.2, wide: 1 },
  r34: { name: 'Raijin GT', mass: 1560, base: 2.665, front: 0.55, tall: 0.48, spin: 2100, torque: 392, peak: 4600, red: 8000, idle: 950, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], final: 3.545, tyre: 0.33, grip: [1.08, 1.0], lock: 0.63, drag: 0.55, awd: 0.22, swing: 4.2, wide: 0.88 },
};
// On top: the arcade part. Brake or handbrake with steering starts a slide, steering sets its angle, and the car holds it by itself. HELP mixes the two.
export const HELP = { now: 0.7 }; // how much the game helps, 0 (only tyres, very hard) to 1
export const STEP = 1 / 240;
const G = 9.81, { abs, max, min, sin, cos, tan, atan2, hypot, exp, sign, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), near = (v, to, by) => v < to ? min(to, v + by) : max(to, v - by);
const ALONG = 0.11, ACROSS = 0.15, SLIDE = 0.84; // slip where a tyre holds best (share of speed; tan of the angle), and what is left when it slides
const bite = p => p < 1 ? sin(p * PI / 2) : SLIDE + (1 - SLIDE) * exp(-(p - 1) * 0.55);

export function newCar(kind, road, s = 30, d = 14, turn = 0) {
  const p = road.point(s, d), t = road.dir(s);
  return { kind, spec: CARS[kind], x: p[0], y: p[1], z: p[2], a: atan2(t[0], t[1]) + turn, vx: 0, vy: 0, r: 0, steer: 0, wheel: 0, gas: 0, brake: 0, w: 0, gear: 1, rpm: 900, wait: 0, kick: 0, push: 0, s, d, manual: false, hit: 0, scrape: 0, slip: 0, slipF: 0, refused: 0, limit: false, still: 0, side: 0, since: 0, ease: 1, tap: 0, tapWay: 0, touch: 0, nx: 0, nz: 0 };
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
  const k = c.spec, help = HELP.now, A = clamp(help * 1.45, 0, 1), more = 1 + 0.25 * A, v = hypot(c.vx, c.vy), L = k.base, b1 = L * (1 - k.front), b2 = L * k.front;
  // 1. keys turn into feet and hands: quick, but not at once
  let gas = keys.gas, brake = keys.brake;
  if (!c.manual) { if (c.gear < 0) { [gas, brake] = [brake, gas]; if (brake && c.vx > -0.6) { c.gear = 1; c.wait = 0.12; } } else if (brake && !gas && c.vx < 0.6 && v < 1) { c.gear = -1; c.wait = 0.12; } }
  c.gas = near(c.gas, gas, dt * (gas > c.gas ? 6 : 9)); c.brake = near(c.brake, brake, dt * (brake > c.brake ? 7 : 12));
  const to = keys.steer; c.steer = near(c.steer, to, dt * (to === 0 ? 7 : to * c.steer < 0 ? 11 : 5.5));
  if (c.manual) { if (keys.up) shift(c, 1); if (keys.down) shift(c, -1); } if (keys.kick) c.kick = 0.22;
  for (const t of ['wait', 'kick', 'refused', 'hit', 'touch', 'tap']) c[t] = max(0, c[t] - dt * (t === 'hit' ? 2 : 1));

  // 2. front wheels: enough lock for the grip there is, plus the part that falls into the slide by itself
  const slow = max(v, 4), reach = min(k.lock, 1.15 * ACROSS + L * k.grip[0] * more * G / (slow * slow)), fall = c.vx > 3 ? atan2(c.vy + b1 * c.r, c.vx) : 0;
  const easy = clamp((v - 4) / 4, 0, 1), self = abs(fall) > 0.05 ? fall - 0.05 * sign(fall) : 0; c.wheel = clamp(c.steer * reach + self * (0.25 + 0.35 * help) * easy, -k.lock, k.lock);

  // 3. weight moves back under throttle and forward under braking
  const N = k.mass * G, lean = clamp(c.push * k.mass * k.tall / L, -N * 0.3, N * 0.3), Nf = N * b2 / L - lean, Nr = N * b1 / L + lean;

  // 4. engine, gears, rear wheels
  const i = ratio(c, c.gear), turn = abs(c.w * i) * 9.549, launch = c.gas > 0.05 ? k.idle + 2600 * c.gas : k.idle, on = c.wait <= 0;
  const free = c.wait > 0 || !c.gear; c.rpm = near(c.rpm, max(on ? turn : c.w * i * 9.549, launch), dt * (free ? 9000 : 40000)); c.limit = turn > k.red;
  let drive = 0; if (on) drive = (c.limit ? 0 : power(k, clamp(max(turn, launch), 0, k.red)) * c.gas) - k.torque * 0.2 * (1 - c.gas) * min(1, turn / k.red * 1.6) * (turn > k.idle ? 1 : 0); // engine brake
  let Tr = drive * i * 0.9; if (c.kick > 0 && c.gas > 0.2 && on) Tr += k.torque * i * 1.5 * (c.kick / 0.22);
  const Br = keys.hand ? N * 0.75 * k.tyre * (1 - A) : 0; // the foot brake acts on the whole car (step 6), so it never upsets the steering

  // 5. tyres. Pushing and holding sideways share one grip, so spinning wheels slide out
  const ref = max(abs(c.vx), 3.5), R = k.tyre, sideR = c.vy - b2 * c.r, along = (c.w * R - c.vx) / ref / ALONG, across = sideR / ref / ACROSS, slip = hypot(along, across) || 1e-6;
  const muR = k.grip[1] * more * Nr * bite(slip), Fxr = muR * along / slip, Fyr = -muR * across / slip; c.slip = slip;
  let share = k.awd * clamp((abs(along) - 0.7) * 1.2, 0, 1) * (keys.hand ? 0 : 1), toFront = share * max(0, Tr) / R; Tr *= 1 - share;
  const cs = cos(c.wheel), sn = sin(c.wheel), fx = c.vx * cs + (c.vy + b1 * c.r) * sn, fy = -c.vx * sn + (c.vy + b1 * c.r) * cs, capF = k.grip[0] * more * Nf, wantF = min(toFront, capF * 0.78);
  const slipF = abs(fy) / max(abs(fx), 3.5) / ACROSS, Fy1 = -capF * bite(slipF) * Math.sqrt(1 - (wantF / capF) ** 2) * sign(fy) * min(1, abs(fy) * 4); c.slipF = slipF;
  const Fxf = wantF * cs - Fy1 * sn, Fyf = wantF * sn + Fy1 * cs;
  { // turning speed of the rear wheels, solved softly so it stays calm at any speed
    const I = 2.2 + 0.11 * i * i * (on ? 1 : 0) * 0.35, soft = k.grip[1] * more * Nr * 1.57 / ALONG / ref * R * R * (slip < 1.3 ? 1 : 0.15), old = c.w; c.w += dt * (Tr - Fxr * R) / (I + dt * soft);
    const bs = Br * dt / (I + dt * soft); c.w = abs(c.w) <= bs ? 0 : c.w - sign(c.w) * bs; if (Br && old * c.w < 0) c.w = 0;
  }

  // 6. slope, air, and the sum of it all
  const slope = road.slope(c.s), lane = road.dir(c.s), bank = abs(c.d) < 12 ? road.val(road.tilt, c.s) : 0, gx = -G * slope * lane[0] + G * bank * lane[1], gz = -G * slope * lane[1] - G * bank * lane[0], sa = sin(c.a), ca = cos(c.a);
  const roll = k.mass * (0.13 + 12.5 * c.brake + (keys.hand ? (c.side ? 2.5 : 6) * A : 0)) * min(1, v * 2) / max(v, 0.01), ax = (Fxr + Fxf - (k.drag * v + roll) * c.vx) / k.mass + gx * sa + gz * ca, ay = (Fyr + Fyf - (k.drag * v + roll) * c.vy) / k.mass + gx * ca - gz * sa;
  c.push += (ax - c.push) * min(1, dt * 9);
  c.vx += dt * (ax + c.r * c.vy); c.vy += dt * (ay - c.r * c.vx); c.r += dt * (b1 * Fyf - b2 * Fyr) / k.spin;
  slide(c, keys, road, dt, A, more, ax, ay, gx * sin(c.a) + gz * cos(c.a), gx * cos(c.a) - gz * sin(c.a), gas, brake);
  const beta = angle(c), worse = beta * c.r > 0; // the soft edge: past 50 degrees the car does not like to turn further
  c.r *= 1 - dt * (0.4 + 0.8 * help + help * clamp((c.slip - 1) / 2, 0, 1) + (worse ? 9 * help * clamp((abs(beta) - 0.8) / 0.3, 0, 1) * (abs(beta) < 1.25 ? 1 : 0) : 0));
  if (v < 5 && abs(along) < 1.2 && !keys.hand) { const q = min(1, dt * 14 * clamp((5 - v) / 3, 0, 1)), rk = c.vx * tan(c.wheel) / L; c.r += (rk - c.r) * q; c.vy += (rk * b2 - c.vy) * q; } // walking pace: simple steering
  if (v < 0.25 && !c.gas && (c.brake || abs(slope) < 0.2)) { c.vx *= 1 - dt * 12; c.vy *= 1 - dt * 12; c.r *= 1 - dt * 12; if (c.brake || keys.hand || v < 0.1) { c.vx = c.vy = c.r = 0; c.w = 0; } }

  // 7. automatic gears: never in the middle of a slide
  if (!c.manual && c.gear > 0 && on && !keys.hand) { const real = max(0, c.vx) / R * i * 9.549, sliding = abs(beta) > 0.2 || along > 1.5; const down = c.gear > 1 && c.vx / R * ratio(c, c.gear - 1) * 9.549;
    if (!sliding && real > k.red * 0.94 && c.gear < k.gears.length) { c.gear++; c.wait = 0.18; } else if (c.gear > 1 && down < k.red * (c.gear === 2 ? 0.3 : c.gas > 0.5 ? 0.72 : 0.62) && (!sliding || real < k.red * 0.2)) { c.gear--; c.wait = 0.15; } }

  // 8. move, find the place on the road, stay inside the borders
  if (c.touch > 0 && v < 7 && keys.gas && -(sa * c.nx + ca * c.nz) > 0.15) c.a += dt * 1.1 * (keys.steer || sign(c.nx * ca - c.nz * sa) || 1); // nose in the wall: throttle and steering turn it free
  const nsa = sin(c.a += dt * c.r), nca = cos(c.a); let wx = c.vx * nsa + c.vy * nca, wz = c.vx * nca - c.vy * nsa; c.x += dt * wx; c.z += dt * wz;
  let at = road.find(c.x, c.z, c.s); const t = road.dir(at.s), lie = abs(nsa * t[1] - nca * t[0]), h = road.hold(at.s, at.d, 0.92 + 1.25 * lie); c.scrape = 0;
  if (h) {
    let nx = (h.d - at.d) * t[1] + (h.s - at.s) * t[0], nz = -(h.d - at.d) * t[0] + (h.s - at.s) * t[1]; c.x += nx; c.z += nz; const l = hypot(nx, nz) || 1; nx /= l; nz /= l; at = h; // only pushed out, never put on a point of the road: that would pin the car there
    c.touch = 0.2; c.nx = nx; c.nz = nz;
    const into = -(wx * nx + wz * nz); if (into > 0) { const all = hypot(wx, wz), hard = into / max(all, 0.1); if (into > 1.2) { c.hit = min(1, max(c.hit, into / 12)); }
      let tx = wx + nx * into, tz = wz + nz * into; const keep = into > 1.2 ? 1 - 0.5 * hard * hard : 1; tx *= keep; tz *= keep; const m = hypot(tx, tz); if (m > 1) { const loss = min(m, dt * 2.5) / m; tx -= tx * loss; tz -= tz * loss; c.scrape = 1; }
      wx = tx + nx * into * 0.12; wz = tz + nz * into * 0.12; c.vx = wx * nsa + wz * nca; c.vy = wx * nca - wz * nsa;
      const line = m > 1 ? atan2(tx, tz) : c.a; let off = (c.a - line) % (2 * PI); off = off > PI ? off - 2 * PI : off < -PI ? off + 2 * PI : off; if (abs(off) < 1.2) c.r -= off * min(1, into * 0.25) * (into > 1.2 ? 1.6 : 0.05); }
  }
  c.s = at.s; c.d = at.d; c.y = road.height(c.s, c.d); c.still = v < 0.6 && keys.gas ? c.still + dt : 0;
  return c;
}
// The arcade part. side: which way the car slides (1 nose to the left). A: how strong, 0 to 1
function slide(c, keys, road, dt, A, more, ax, ay, gf, gl, gas, brake) {
  if (A <= 0) { c.side = 0; return; } const k = c.spec, v = hypot(c.vx, c.vy), b = angle(c), way = keys.steer; if (brake && v > 5.5 && way && c.steer * way > 0.7) { c.tap = 0.5; c.tapWay = way; } // braking in a straight line never starts a slide
  if (c.vx < 5 || v < 5) { c.side = 0; return; }
  const tapped = c.tap > 0 && gas && !brake && way !== -c.tapWay, start = way && c.vx > 7 && (keys.hand || c.kick > 0) || tapped; // handbrake, clutch kick, or brake while steering, then throttle
  const to = way || c.tapWay; if (start && c.side !== to && (!c.side || keys.hand || c.kick > 0)) { c.side = to; c.ease = 1; c.since = 0; c.tap = 0; } else if (!c.side && gas && way * b > 0.25) { c.side = way; c.since = 0.3; }
  const path = (ay * c.vx - ax * c.vy) / (v * v); // how fast the way of the car turns now
  if (!c.side) { if (abs(b) > 0.1) c.r += (path - 4 * b - c.r) * min(1, dt * 5 * A); return; } // a slide nobody asked for goes away
  c.since += dt; const o = c.side, into = way * o, on = min(1, c.since * 5), free = c.s < 74 && c.d > 5; if (c.since > 1 && b * o < 0.1 && into <= 0) { c.side = 0; return; }
  const hold = keys.hand || into > 0 || gas && (free || road.bendAt(c.s + v * 0.3) * o > 1 / 70); c.ease = near(c.ease, hold ? 1 : 0, dt * (hold ? 8 : 0.6 + (gas ? 1 : 0))); // letting go ends the slide slowly, and so does a straight road; a short lift does not
  const aim = o * k.wide * (0.54 + (into > 0 ? 0.24 : 0.48) * into + (keys.hand ? 0.12 : 0)) * c.ease; // the angle it goes to
  const most = k.grip[1] * more * G / v; let turn = o * most * (0.66 + (into > 0 ? 0.75 : 0.56) * into); if (!free) turn += (clamp(road.bendAt(c.s + v * 0.3) * v, -most, most) - turn) * (0.15 + 0.4 * (1 - abs(into))); // helps to follow the road
  const f = dt * (turn - path) * A * on, vx = c.vx - c.vy * f, vy = c.vy + c.vx * f; c.vx = vx; c.vy = vy;
  c.r += (turn + k.swing * (aim - b) - c.r) * min(1, dt * 12 * A);
  const now = (ax * vx + ay * vy) / v, want = (gf * vx + gl * vy) / v - k.drag * v * v / k.mass - 2.2 * abs(b) - (brake ? 10 : 0) - (keys.hand ? 2.5 : 0) + c.gas * min(5, 0.62 * k.torque * k.peak / 9.549 / k.mass / v) * (free ? clamp((13 - v) / 3, 0, 1) : 1), g = 1 + dt * (want - now) * A * on / v; c.vx *= g; c.vy *= g;
  c.slip = max(c.slip, 1 + abs(b) * 5); c.wheel += (clamp(atan2(c.vy + k.base * 0.5 * c.r, c.vx) + o * 0.08 * (1 + into), -k.lock, k.lock) - c.wheel) * A;
}
export function putBack(c, road, s = c.s) { const d = s > 18 && s < 70 && c.d > 6 ? c.d : 0, n = newCar(c.kind, road, clamp(s, 6, road.length - 12), d); n.manual = c.manual; return Object.assign(c, n); }
// Real time in, even steps out, so the car drives the same on every screen. Presses count once.
export function run(c, keys, road, seconds) {
  c.left = min((c.left || 0) + seconds, 0.1); let k = keys;
  while (c.left >= STEP) { c.left -= STEP; step(c, k, road); if (k.up || k.down || k.kick) k = { ...k, up: false, down: false, kick: false }; }
  return k !== keys || !(keys.up || keys.down || keys.kick); // false: too little time went by, so ask again with the same presses
}
