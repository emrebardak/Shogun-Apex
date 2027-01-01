// Turns the pictures of the engines (made with ElevenLabs, model Muse Image 2, on a green background) into two strips for the shop: assets/engines/large.png and small.png.
// node tools/bake-engines.mjs <folder with own.png, i4.png ...>   (needs ffmpeg)
import { spawnSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { ENGINES } from '../src/drift/power.js';
const [dir] = process.argv.slice(2), OUT = new URL('../assets/engines/', import.meta.url), NAMES = ['own', ...Object.keys(ENGINES)], COLOURS = 40; mkdirSync(OUT, { recursive: true });
const run = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 28 }); if (r.status) throw Error(r.stderr); return r.stdout; };
const green = (r, g, b) => g > 110 && g > r * 1.45 && g > b * 1.45;
const read = name => { // the picture, and the part of it where the engine is
  const head = run(['-i', `${dir}/${name}.png`, '-frames:v', 1, '-c:v', 'ppm', '-f', 'image2pipe', '-']), [, w, h] = head.subarray(0, 20).toString('latin1').match(/^P6\s+(\d+)\s+(\d+)/).map(Number), d = head.subarray(head.length - w * h * 3); let l = w, r = 0, t = h, b = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3; if (!green(d[i], d[i + 1], d[i + 2])) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); } } return { w, d, l, r, t, b };
};
const all = NAMES.map(read);
for (const [file, W, H] of [['large', 96, 84], ['small', 32, 28]]) {
  const sheet = Buffer.alloc(W * NAMES.length * H * 4);
  all.forEach(({ w, d, l, r, t, b }, n) => { const step = Math.max((r - l) / W, (b - t) / H), left = (W - (r - l) / step) / 2, top = H - (b - t) / step; // all of them stand on the same floor
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sum = [0, 0, 0]; let full = 0, seen = 0; for (let v = Math.floor(t + (y - top) * step); v < t + (y + 1 - top) * step; v++) for (let u = Math.floor(l + (x - left) * step); u < l + (x + 1 - left) * step; u++) { full++; if (u < l || u >= r || v < t || v >= b) continue; const i = (v * w + u) * 3; if (green(d[i], d[i + 1], d[i + 2])) continue; seen++; for (const c of [0, 1, 2]) sum[c] += d[i + c]; }
      if (seen < full / 2) continue; const o = (y * W * NAMES.length + n * W + x) * 4, q = sum.map(s => s / seen); q[1] = Math.min(q[1], Math.max(q[0], q[2]) * 1.02); /* no green light on the edges */ q.forEach((s, c) => { sheet[o + c] = Math.round(s); }); sheet[o + 3] = 255; } });
  run(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W * NAMES.length}x${H}`, '-i', '-', '-vf', `split[a][b];[a]palettegen=max_colors=${COLOURS * 4}:reserve_transparent=1[p];[b][p]paletteuse=dither=none`, '-frames:v', 1, '-update', 1, (OUT.pathname + file + '.png').replace(/^\/([A-Z]:)/i, '$1')], sheet);
}
