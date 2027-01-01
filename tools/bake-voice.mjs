// Cuts the clicks, chimes, night and winter loops and the spoken lines, all made with ElevenLabs.
// node tools/bake-voice.mjs <folder with tap.mp3 ...> <empty folder outside of the repository>   (needs ffmpeg). Then tools/pack-voice.mjs with the second folder. Names after the folders: only these
import { spawnSync } from 'node:child_process'; import { LINES } from '../src/drift/cheer.js'; const [dir, to, ...only] = process.argv.slice(2), RATE = 44100, OUT = to + '/';
const run = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 28 }); if (r.status) throw Error(r.stderr); return r.stdout; };
const read = name => { const b = run(['-i', `${dir}/${name}.mp3`, '-ac', 1, '-ar', RATE, '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const write = (name, a) => run(['-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', `${OUT}${name}.mp3`], Buffer.from(a.buffer, a.byteOffset, a.byteLength));
const top = a => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

// One shot: the silence at both ends goes, and all of them get the same highest point
const SHOTS = ['tap', 'start', 'back', 'card', 'part1', 'part2', 'paint', 'begin', 'finish', 'medal', 'record', 'snap', 'medium', 'big', 'ten', 'lost', 'thunder', 'buy', 'poor', 'coins', ...['ja', 'en', 'tr'].flatMap(l => ['go', 'finish', 'bronze', 'silver', 'gold', 'record', ...Object.values(LINES).flat(), /* the drift points, with the three for a spin */ 'fast', 'slow', 'title', 'won', 'beaten', 'car-ae86', 'car-rx7', 'car-r34', 'car-beetle', 'car-s14', 'car-hilux', 'car-fukuro', 'bought', 'poor', 'map-haruna', 'map-ring', 'map-city', 'run-upper', 'run-lower', 'run-full', 'run-lap', 'run-three', 'run-free', 'sky-sunset', 'sky-night', 'sky-rain', 'sky-snow'].map(n => `${l}-${n}`))];
for (const name of only.length ? only : SHOTS) {
  const a = read(name), least = top(a) * 0.02, from = Math.max(0, a.findIndex(v => Math.abs(v) > least) - 200), to = Math.min(a.length, a.findLastIndex(v => Math.abs(v) > least) + 0.05 * RATE | 0);
  const out = a.slice(from, to), g = 0.7 / top(out); for (let i = 0; i < out.length; i++) out[i] *= g * Math.min(1, i / 100, (out.length - i) / (0.04 * RATE)); write(name, out); console.log(name, (out.length / RATE).toFixed(2), 's');
}
// Loops, as in bake-sound.mjs: blended with their own beginning, the first 0.3 s once more at the end. See LOOPS in src/sound.js
for (const [name, T, loud] of [['insects', 20, 0.035], ['snowwind', 20, 0.05]].filter(([n]) => !only.length || only.includes(n))) {
  const X = 2, a = read(name), x = X * RATE, n = T * RATE, out = new Float32Array(n + 0.3 * RATE);
  for (let i = 0; i < n; i++) { out[i] = a[i + x]; const k = (i - (n - x)) / x; if (k > 0) out[i] = a[i + x] * Math.cos(k * Math.PI / 2) + a[i - (n - x)] * Math.sin(k * Math.PI / 2); }
  for (let i = n; i < out.length; i++) out[i] = out[i - n];
  const g = loud / Math.sqrt(out.reduce((s, v) => s + v * v, 0) / out.length); for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * g); write(name, out); console.log(name, 'loop', T, 's');
}
