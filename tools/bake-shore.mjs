// The sounds of the coast: surf, a harbour and gulls, made with ElevenLabs. Cuts them and packs them into assets/sound/shore.bin, in the form of tools/pack-voice.mjs; their terms forbid single files in public.
// node tools/bake-shore.mjs <folder with surf.mp3, harbour.mp3 and gulls.mp3>   (needs ffmpeg)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; const [dir] = process.argv.slice(2), RATE = 44100, { min, max, cos, sin, PI, sqrt, tanh, abs } = Math;
const run = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 1 << 28 }); if (r.status) throw Error(r.stderr); return r.stdout; };
const read = name => { const b = run(['-i', `${dir}/${name}.mp3`, '-ac', 1, '-ar', RATE, '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const mp3 = a => run(['-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', '-f', 'mp3', '-'], Buffer.from(a.buffer, a.byteOffset, a.byteLength)), files = [];
// Loops: blended with their own beginning, the first 0.3 s once more at the end, as in tools/bake-voice.mjs. See LOOPS in src/sound.js
for (const [name, T, loud] of [['surf', 20, 0.09], ['harbour', 20, 0.05]]) { const X = 1.9 * RATE | 0, a = read(name), n = T * RATE, out = new Float32Array(n + 0.3 * RATE);
  for (let i = 0; i < n; i++) { const k = (i - (n - X)) / X; out[i] = k > 0 ? a[i + X] * cos(k * PI / 2) + a[i - (n - X)] * sin(k * PI / 2) : a[i + X]; } for (let i = n; i < out.length; i++) out[i] = out[i - n];
  const g = loud / sqrt(out.reduce((s, v) => s + v * v, 0) / out.length); files.push([name, mp3(out.map(v => tanh(v * g)))]); }
// Single cries: seconds from and to in the recording
const gulls = read('gulls'); for (const [name, from, to] of [['gull1', 2.45, 2.95], ['gull2', 4.62, 8.6], ['gull3', 5.25, 6.9]]) { const a = gulls.slice(from * RATE, to * RATE), top = a.reduce((m, v) => max(m, abs(v)), 0), fade = 0.06 * RATE; files.push([name, mp3(a.map((v, i) => v / top * 0.7 * min(1, i / fade, (a.length - i) / fade / 2)))]); }
const list = Buffer.from(JSON.stringify(files.map(([n, b]) => [n, b.length]))), size = Buffer.alloc(4); size.writeUInt32LE(list.length); const data = Buffer.concat([size, list, ...files.map(f => f[1])]); fs.writeFileSync(new URL('../assets/sound/shore.bin', import.meta.url), data); console.log(files.map(([n, b]) => `${n} ${b.length}`).join(', '), 'together', data.length);
