// The seven cars as data. out: not in the game, only in the test world (tools/drift.html). feel: what the car makes of the sliders in TUNE (1 = as set there; max: degrees more or less), so the Suzume drives exactly as the sliders say.
//   gain, snap: how quickly the angle grows and follows. grip: tighter drifts. scrub: speed lost to angle. fade, swap, spin: as in TUNE. power: engine
// spec: metres, from the model files. tyre: radius, rear and half: where the rear wheels are. pipes: ends of the exhaust. high: how much higher its lights are than on the others, hood: the same for the camera on the bonnet, up and forward. without: parts that cannot be chosen for it. ps: the number shown for its power, turbo: false, it can never get one (power.js). The engine's side of a car is in engine-voice.js
export const CAR = {
  ae86: { name: 'Suzume 1600', ps: 130, paint: [['#e4e8e6', '#1c1f27'], ['#b3202c', '#1c1f27'], ['#9aa4ad', '#2b3039'], ['#8fd6bd', '#1c1f27']], pipes: [[0.32, 0.32, -2.08]], spec: { base: 2.4, tyre: 0.3, rear: 1.19, half: 0.7 },
    feel: { gain: 1, snap: 1, max: 0, grip: 1, scrub: 1, fade: 1, swap: 1, spin: 1, power: 1 } }, // light and even
  r34: { name: 'Raijin GT', ps: 280, paint: [['#2350d8'], ['#e4e8e6'], ['#8f9aa5'], ['#f0702a']], pipes: [[0.35, 0.3, -2.36], [0.475, 0.3, -2.36]], spec: { base: 2.68, tyre: 0.33, rear: 1.34, half: 0.78 },
    feel: { gain: 0.8, snap: 0.86, max: -3, grip: 1.24, scrub: 1, fade: 1.15, swap: 1.1, spin: 1.3, power: 1.25 } }, // heavy, strong and calm
  s14: { name: 'Kitsune 200', ps: 220, paint: [['#d8402c'], ['#e4e8e6'], ['#5b3fa0'], ['#1c1f27']], pipes: [[0.525, 0.24, -2.26], [-0.525, 0.24, -2.26]], spec: { base: 2.52, tyre: 0.29, rear: 1.26, half: 0.79 },
    feel: { gain: 1.1, snap: 1, max: 5, grip: 1.18, scrub: 0.9, fade: 1.2, swap: 0.95, spin: 1.5, power: 1.08 } }, // the drift car: biggest angle, keeps its speed, forgives
  rx7: { name: 'Hotaru R', ps: 255, paint: [['#f2b21c'], ['#b3202c'], ['#e4e8e6'], ['#2b3039']], pipes: [[-0.42, 0.24, -2.1]], spec: { base: 2.45, tyre: 0.336, rear: 1.23, half: 0.69 },
    feel: { gain: 1.3, snap: 1.2, max: 2, grip: 1, scrub: 1, fade: 0.75, swap: 0.9, spin: 0.7, power: 1.15 } }, // quick and nervous
  beetle: { name: 'Kabuto Turbo', ps: 210, paint: [['#c02026'], ['#e8dcc0'], ['#7fb4c8'], ['#1c1f27']], pipes: [[0.554, 0.305, -2.02], [-0.554, 0.305, -2.02]], spec: { base: 2.54, tyre: 0.33, rear: 1.27, half: 0.785 },
    feel: { gain: 1.1, snap: 0.95, max: -1, grip: 1.12, scrub: 1.05, fade: 1.25, swap: 1.05, spin: 1.4, power: 1.12 } }, // round and good-natured: turns in willingly, pulls well, hard to spin
  hilux: { name: 'Kuma 4x4', ps: 110, turbo: false, without: ['wheels', 'spoiler', 'front', 'brakes'], paint: [['#35603a'], ['#e4e8e6'], ['#b3202c'], ['#c9a86a']], pipes: [[-0.52, 0.69, -2.62]], spec: { base: 2.86, tyre: 0.44, rear: 1.43, half: 0.76, high: 0.33, hood: [0.55, 0.45] },
    feel: { gain: 0.85, snap: 0.82, max: -4, grip: 0.96, scrub: 1.08, fade: 1.2, swap: 1.2, spin: 1.5, power: 0.92 } }, // a pickup: heavy, slow to turn in, wide slides, hard to spin
  brz: { out: true, name: 'Tsubame BX', ps: 285, paint: [['#2fae9c'], ['#2350d8'], ['#e4e8e6'], ['#d8402c']], pipes: [[0.48, 0.28, -2.14], [-0.48, 0.28, -2.14]], spec: { base: 2.57, tyre: 0.32, rear: 1.285, half: 0.78 },
    feel: { gain: 0.95, snap: 1.05, max: -6, grip: 1.38, scrub: 1.05, fade: 0.85, swap: 0.95, spin: 1.2, power: 1.27 } }, // strong and planted: most grip, less angle, tightest corners
};
