// Fingers on the buttons: which keys they hold
import assert from 'node:assert/strict'; import { held } from '../src/ui/touch.js';
const r = (left, top, w, h) => ({ left, top, right: left + w, bottom: top + h }), box = { KeyA: r(14, 266, 96, 112), KeyD: r(110, 266, 96, 112), Space: r(640, 198, 190, 58), KeyS: r(640, 266, 84, 112), KeyW: r(734, 266, 96, 112) }, on = (...f) => [...held(f.map(([x, y, steer = false]) => ({ x, y, steer })), box)].sort().join(' ');
assert.equal(on([60, 320, true]), 'KeyA'); assert.equal(on([111, 320, true]), 'KeyD'); assert.equal(on([300, 100, true]), 'KeyD', 'slid off the arrows: still steering');
assert.equal(on([780, 320]), 'KeyW'); assert.equal(on([660, 320]), 'KeyS'); assert.equal(on([729, 320]), 'KeyS KeyW', 'between the pedals: burnout'); assert.equal(on([740, 220]), 'Space'); assert.equal(on([780, 261]), 'KeyW Space');
assert.equal(on([600, 320]), 'KeyS', 'slid off the pedals: the nearest one'); assert.equal(on([60, 320, true], [780, 320]), 'KeyA KeyW'); assert.equal(on(), ''); console.log('touch ok');
