// The car's sound, sample by sample, from recorded loops (tools/bake-car-sound.mjs). Runs in the browser's sound thread, and in node for the tests.
// It keeps one crankshaft turning and reads the two loops nearest to the revs at the same place of the engine's cycle, so gliding through the revs has no wobble.
const { min, max, abs, exp, floor, random, tanh, sqrt, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));
export const CARS = { // red: the limiter. eager: how quickly the revs follow, less is a heavier engine. beat: how slowly it beats. boost, bass, bangs: how much of each, boost 0 is a car without a turbo. lag: s the turbo needs, fall: s it goes on spinning without gas, on the gauge too. rough: how uneven the beats are, sharp: more of the high tones, both only above the idle. calm: the bass of the idle, where it is not the same. spool: how loud the turbo is while it spins up, 0 is only the blow-off. more: how much louder the engine is on gas. tail: s of quieter and quieter bangs at the end. tone: its pitch. spins: from which revs on the turbo works, for engines that turn slowly. belt: a supercharger, it turns with the engine and has no blow-off. idle: revs standing. limit: every cut at the red line bangs, this strong; without it only some do. blow, pops: which of the blow-offs and bangs in extras.wav are its own, from and up to
  ae86: { red: 7600, idle: 980, beat: 1, boost: 0.55, bass: 0.9, bangs: 0.75, lag: 0.5, tone: 1 }, r34: { red: 7600, idle: 1060, beat: 1, boost: 0.72, bass: 2, bangs: 1, lag: 0.5, tone: 1, blow: [1, 4] }, s14: { red: 7400, idle: 1250, beat: 2, boost: 0.9, bass: 1.8, bangs: 0.9, lag: 0.75, fall: 0.45, tone: 0.92, blow: [4, 5], pops: [17, 22] },
  rx7: { red: 9000, idle: 1170, beat: 0.75, boost: 0.8, bass: 2.85, calm: 1.2, rough: 0.8, sharp: 0.4, more: 1, bangs: 1.25, lag: 0.3, tone: 1.12, tail: 1.1, spool: 0, pops: [12, 17] }, brz: { red: 7400, beat: 1, boost: 0.7, bass: 1.7, bangs: 0.5, lag: 0.06, tone: 0.85, belt: true },
  beetle: { red: 6700, idle: 1290, beat: 1, boost: 0.54, bass: 1.6, calm: 0.5, bangs: 0.7, lag: 0.5, tone: 1, blow: [1, 4], pops: [7, 12] }, // the turbo of the Raijin, a bit quieter
  fukuro: { red: 6200, idle: 980, eager: 0.75, beat: 1, boost: 0, bass: 0.9, more: 0.25, bangs: 0.4, lag: 0.5, tone: 0.95 }, // for now the four of the Suzume, calmer and without its turbo
  hilux: { red: 3900, idle: 825, eager: 0.55, beat: 1.3, boost: 0, spins: 1400, bass: 2, calm: 1.3, rough: 0.35, sharp: 0.5, more: 0.9, bangs: 1.3, lag: 0.3, tone: 1, tail: 0.6, pops: [12, 22] }, // no turbo, an open and loud exhaust that bangs. red: just above its highest recorded loop, or the sound would only play faster
  // The engines to buy (ENGINES in power.js). The owner set these numbers by ear on 2027-01-01
  i4: { red: 9000, idle: 782, beat: 1, boost: 0.15, bass: 0.3, rough: 0, sharp: 0.85, bangs: 0.8, lag: 0.3, tone: 1, limit: 1 }, i6: { red: 8000, idle: 747, beat: 1, boost: 0, bass: 0, rough: 0, sharp: 0, bangs: 0.8, lag: 0.3, tone: 1, limit: 1.5 },
  i6t: { red: 7000, idle: 690, beat: 1, boost: 0.8, bass: 0.6, rough: 0, sharp: 0, bangs: 0.8, lag: 0.5, tone: 1, blow: [1, 4], limit: 1.5 }, i5t: { red: 7000, idle: 743, beat: 1, boost: 0.7, bass: 0.6, rough: 0, sharp: 0, bangs: 1, lag: 0.3, tone: 1, blow: [1, 4], limit: 1.5 },
  f6: { red: 9000, idle: 790, beat: 1, boost: 0, bass: 0, rough: 0, sharp: 0, bangs: 0.8, lag: 0.3, tone: 1, limit: 1.5 }, v10: { red: 9000, idle: 782, beat: 1, boost: 0.05, bass: 2.6, rough: 0.45, sharp: 0.75, bangs: 0.8, lag: 0.3, tone: 1, limit: 1.5 },
};
export const blowing = (car, rpm) => car.belt ? clamp(rpm / car.red, 0, 1) ** 1.5 : clamp((rpm - (car.spins ?? 2300)) / (car.spins ? 2000 : 3200), 0, 1); // the boost that these revs give in the end

const LUMPY = [0.55, -0.45, 0.1, -0.5, 0.4, -0.1]; // strong and weak beats of a tuned rotary, over three turns
const cubic = (d, from, n, p) => { const i = floor(p), f = p - i, g = k => d[from + (k < 0 ? k + n : k >= n ? k - n : k)], a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))); };

export class EngineVoice {
  constructor(rate, book, sounds, kind = 'ae86') { // sounds: { ae86, r34, extras } as Float32Array
    Object.assign(this, { rate, book, sounds, kind, turn: 0, rpm: 900, load: 0, boost: 0, cutting: 0, firing: 0, bounce: 0, wasGas: 0, fire: 0, nextBang: 0, hush: 1, edge: 0, beat: 0, dip: 0, shots: [], tone: 0, rub: 0, slip: 0, low: 0, dull: 0, air: 0, out: 0 });
    this.now = { rpm: 900, gas: 0, slip: 0 }; this.mix = { all: 0.6, engine: 1, turbo: 1, bangs: 1, tyres: 1 };
  }
  set(now) { Object.assign(this.now, now); }
  shot(part, loud, speed) { if (this.shots.length < 14) this.shots.push({ ...part, at: 0, loud, speed: speed * this.book.rate / this.rate }); }
  pick(list, [a, b]) { return list[a + floor(random() * (b - a))]; }
  bang(loud, more = 1) { this.banged = loud; this.shot(this.pick(this.book.parts.bangs, CARS[this.kind].pops ?? [0, 12]), more * loud * (0.6 + 0.4 * random()) * CARS[this.kind].bangs * this.mix.bangs, 0.8 + 0.35 * random()); }
  loops(list, d) { // the two neighbours at this place of the cycle
    let i = 0; while (i < list.length - 2 && this.rpm > list[i + 1].rpm) i++; const a = list[i], b = list[i + 1], x = clamp((this.rpm - a.rpm) / (b.rpm - a.rpm), 0, 1), read = l => { const p = this.turn % l.cycles / l.cycles * l.length; return cubic(d, l.from, l.length, p); };
    return x <= 0 ? read(a) : x >= 1 ? read(b) : read(a) * (1 - x) ** 0.75 + read(b) * x ** 0.75;
  }
  render(out) {
    const { rate, now, mix, book } = this, car = CARS[this.kind], bank = this.sounds[this.kind], extra = this.sounds.extras, dt = 1 / rate, soft = s => 1 - exp(-dt / s), kRpm = soft(0.025), kOn = soft(0.006), kOff = soft(0.02), kUp = soft(car.lag), tail = car.tail ?? 0, kDown = soft(car.fall ?? 0.12), kKeep = soft(1.1), kSlow = soft(0.05), kEdge = soft(1 / (2 * PI * 700)), kBeat = soft(0.0015), kLow = soft(1 / (2 * PI * 130)), kDull = soft(1 / (2 * PI * 1400)), kCut = soft(0.03), kBack = soft(0.018), whistle = book.parts.whistle[0], squeal = book.parts.squeal[0];
    // Gas lifted, or lifted a little for a gear change
    if (this.wasGas > 0.5 && now.gas <= 0.5) { if (this.boost > 0.35 && !car.belt && car.boost) { this.shots = this.shots.filter(h => !h.blow); this.shot({ ...this.pick(book.parts.flutter, car.blow ?? [0, 1]), blow: 1 }, this.boost * (now.gas ? 0.45 : 0.85) * car.boost * mix.turbo, 0.9 + 0.2 * random()); } if (this.rpm > min(4200, car.red * 0.65)) { this.fire = 0.5 + 0.7 * random() * this.boost + 0.2 * this.boost + tail; this.nextBang = 0.05 + 0.05 * random(); } }
    if (now.gas > 0.5) this.fire = 0; this.wasGas = now.gas;
    for (let i = 0; i < out.length; i++) {
      // Limiter: at the red line the spark is cut for about 35 ms, again and again, like in the Subaru recording (70 ms for one beat)
      const over = now.gas > 0.5 && now.rpm >= car.red * 0.985; if (this.cutting > 0) { this.cutting -= dt; if (this.cutting <= 0) { this.firing = (0.03 + 0.015 * random()) * car.beat; } } else if (over && (this.firing -= dt) <= 0) { this.cutting = (0.03 + 0.012 * random()) * car.beat; if (random() < (car.limit ? 1 : 0.6)) { this.bang(0.8, 3 * (car.limit || 1)); this.dip = 0.6 * min(1, mix.bangs); } } this.dip -= this.dip * kSlow; // the bang comes in the gap and the engine steps back for a moment, so it is not covered
      const cut = this.cutting > 0; this.bounce += ((cut ? -330 : 0) - this.bounce) * (cut ? kCut : kBack); this.rpm += (min(now.rpm, car.red) + this.bounce - this.rpm) * kRpm; this.turn = (this.turn + this.rpm / 120 * dt) % 166320; // a number that all loop lengths divide
      const gas = cut ? 0 : now.gas; this.load += (gas - this.load) * (gas > this.load ? kOn : kOff);
      // Exhaust and engine
      const on = this.loops(book[this.kind].on, bank), off = this.load < 0.98 ? this.loops(book[this.kind].off, bank) : 0, q = clamp(this.rpm / car.red, 0, 1); this.dull += (on - this.dull) * kDull;
      let s = on * this.load * (0.75 + 0.45 * q) + (1 - this.load) * (0.32 * off + 0.38 * this.dull) * (0.7 + 0.3 * q); this.low += (s - this.low) * kLow; const up = clamp((this.rpm - (car.idle ?? 900) - 100) / 1200, 0, 1); s += this.low * (car.bass + ((car.calm ?? car.bass) - car.bass) * (1 - up));
      if (car.rough) { this.edge += (s - this.edge) * kEdge; this.beat += (LUMPY[floor(this.turn * 4) % 6] - this.beat) * kBeat; s = (s + up * car.sharp * (s - this.edge)) * max(0, 1 + up * car.rough * this.beat); }
      s *= (1 - this.dip) * mix.engine * (1 + (car.more ?? 0) * this.load);
      // Turbo: spins up on gas, and anti-lag keeps it spinning while it bangs
      const blow = this.shots.find(h => h.blow); this.hush += ((blow ? 0 : 1) - this.hush) * kSlow; if (blow && now.gas > 0.5) blow.loud *= 1 - kSlow; // one turbo sound at a time: the whistle waits for the blow-off, and gas ends the blow-off
      const want = gas * blowing(car, this.rpm); this.boost += (want - this.boost) * (want > this.boost ? kUp : !car.belt && !car.fall && this.fire > tail || cut ? kKeep : kDown);
      this.tone = (this.tone + (0.24 + 0.52 * (car.belt ? q : this.boost ** 0.8)) * car.tone * book.rate / rate) % whistle.length; let t = cubic(extra, whistle.from, whistle.length, this.tone) * this.boost ** 1.5 * 0.42 * this.hush; this.air += ((random() * 2 - 1) - this.air) * 0.3; s += (t + this.air * this.boost ** 2 * this.load * 0.035) * car.boost * (car.spool ?? 1) * mix.turbo;
      // Anti-lag: fuel burning in the exhaust, irregular and dying away
      if (this.fire > 0) { this.fire -= dt; if ((this.nextBang -= dt) <= 0) { const strong = this.fire - tail, end = strong > 0 ? 1 : max(0, this.fire / tail); this.bang(strong > 0 ? 0.45 + 0.55 * min(1, strong * 1.5) : 0.45 * end ** 1.4 + 0.03); this.nextBang = 0.09 * (1 - end) + 0.04 + 0.11 * random() * random() + (random() < 0.2 ? 0.1 : 0); } }
      for (let k = this.shots.length - 1; k >= 0; k--) { const h = this.shots[k]; if (h.at >= h.length - 3 || h.loud < 0.002) { this.shots.splice(k, 1); continue; } s += cubic(extra, h.from, h.length, h.at) * h.loud; h.at += h.speed; }
      // Tyres
      this.slip += (now.slip - this.slip) * kSlow; this.rub = (this.rub + (0.86 + 0.2 * this.slip) * book.rate / rate) % squeal.length; if (this.slip > 0.01) s += cubic(extra, squeal.from, squeal.length, this.rub) * this.slip ** 1.3 * 0.9 * mix.tyres;
      out[i] = tanh(s * 1.1) * mix.all;
    }
    return out;
  }
}

if (typeof registerProcessor === 'function') registerProcessor('car', class extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [['rpm', 900], ['gas', 0], ['slip', 0]].map(([name, defaultValue]) => ({ name, defaultValue, automationRate: 'k-rate' })); } // what the car does now. Not as messages: they can wait in a row, and then the sound comes late
  constructor(o) { super(); const { book, sounds, kind } = o.processorOptions; this.car = new EngineVoice(sampleRate, book, sounds, kind); this.port.onmessage = ({ data }) => { if (data.mix) Object.assign(this.car.mix, data.mix); if (data.sound) this.car.sounds[data.kind] = data.sound; if (data.kind) this.car.kind = data.kind; }; }
  process(_, [out], p) { const now = this.car.now; now.rpm = p.rpm[0]; now.gas = p.gas[0]; now.slip = p.slip[0]; this.car.render(out[0]); if (this.car.banged) { this.port.postMessage({ bang: this.car.banged }); this.car.banged = 0; } for (let i = 1; i < out.length; i++) out[i].set(out[0]); return true; }
});
