// Who speaks when for the new drift points. Run: node --test tests/cheer.test.mjs
import test from 'node:test'; import fs from 'node:fs'; import assert from 'node:assert/strict'; import { makeCheer, LINES, QUIET } from '../src/drift/cheer.js'; import { newScore, runScore } from '../src/drift/points.js';
const stage = (long = 1.1) => { const said = [], played = [], s = { now: 0, said, played, cuts: 0 }; s.cheer = makeCheer({ say: k => (said.push([s.now, k]), long), cut: () => { s.cuts++; if (said.length) said.at(-1).push('cut'); }, play: (k, v) => played.push([s.now, k, v]) }); return s; }, ev = (what, points = 0, why = '') => ({ what, points, side: 1, why });
test('92 lines: 46 for each language, and the three for a spin that the game has', () => assert.equal(Object.values(LINES).flat().length, 49));
test('every line and sound is packed', () => {
  const packed = f => { const b = fs.readFileSync(new URL(`../assets/sound/${f}.bin`, import.meta.url)); return new Set(JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))).map(x => x[0])); }; for (const l of ['ja', 'en']) { const have = packed(l); for (const k of Object.values(LINES).flat()) assert.ok(have.has(`${l}-${k}`), `${l}-${k}`); } const have = packed('clicks'); for (const k of ['snap', 'medium', 'big', 'ten', 'lost', 'note']) assert.ok(k === 'note' || have.has(k), k);
});
test('a whole drive: never two lines at once, silence between them, no line twice in a row, lost points cut in', () => {
  const s = stage(), p = newScore(); for (let i = 0; i < 60 * 300; i++) { const t = i / 60, q = t % 50; runScore(p, { b: (Math.floor(t / 7) % 2 ? -1 : 1) * 0.6, v: 25, spun: q > 47 && q < 47.1 ? 1 : 0, touch: Math.max(0, 0.4 - Math.max(0, t % 9 - 0.1)), grass: 0 }, 1 / 60, q > 30 && q < 30.01 ? 4 : 0); s.now = t; s.cheer.hear(p.news.splice(0), t); }
  assert.ok(s.said.length > 50, s.said.length); let talk = 0; for (let i = 1; i < s.said.length; i++) { const [a, k, c] = s.said[i - 1], [b, l] = s.said[i]; talk++; assert.notEqual(k, l); if (!c) assert.ok(b - a >= 1.1 + QUIET - 1e-9, `${k} ${a} ${l} ${b}`); } assert.ok(s.said.some(x => /^spin/.test(x[1]))); for (const k of ['kiss', 'up100']) assert.ok(s.said.some(x => x[1].startsWith(k)), k);
});
test('a kiss waits a moment for its turn, a cheer does not; R says nothing', () => {
  const s = stage(), go = (t, ...n) => { s.now = t; s.cheer.hear(n, t); }; go(0, ev('step', 2)); go(1, ev('kiss', 100)); go(1.2, ev('step', 2.5)); assert.equal(s.said.length, 1); go(1.75); assert.ok(s.said[1][1].startsWith('kiss')); go(2, ev('medium')); go(3.3); assert.equal(s.said.length, 2, 'too late'); go(9, ev('lost', 500, 'reset')); assert.equal(s.cuts, 0); go(9.1, ev('step', 3)); go(9.2, ev('lost', 500, 'hit')); assert.equal(s.cuts, 1); assert.ok(s.said.at(-1)[1].startsWith('crash'));
});
test('sounds: what the owner chose, one at a time, the notes climb', () => {
  const s = stage(), go = (t, ...n) => { s.now = t; s.cheer.hear(n, t); }; go(0, ev('switch', 150), ev('bank', 4000)); assert.equal(s.played.length, 0); go(1, ev('snap', 100), ev('step', 2)); go(2, ev('step', 3)); go(3, ev('step', 2.5)); go(4, ev('step', 10)); go(5, ev('bank', 5000)); go(6, ev('snap', 100)); go(6.05, ev('lost', 900, 'hit')); assert.deepEqual(s.played.map(x => x[1]), ['note', 'note', 'ten', 'big', 'snap', 'lost']); assert.ok(s.played[1][2] > s.played[0][2]);
});
