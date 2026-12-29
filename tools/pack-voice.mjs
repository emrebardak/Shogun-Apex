// Packs the ElevenLabs sounds into assets/sound/clicks.bin, ja.bin and en.bin: node tools/pack-voice.mjs <folder that tools/bake-voice.mjs wrote>
// Their terms allow the sounds inside a game, not as separate files, so the single files stay out of this public repository. The game then also loads three files in place of ninety.
// A bundle: the length of the list as 4 bytes, the list as JSON [name, bytes], then the MP3 files one after the other
import fs from 'node:fs'; const [dir] = process.argv.slice(2), all = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).sort();
for (const [out, fits] of [['ja', f => f.startsWith('ja-')], ['en', f => f.startsWith('en-')], ['clicks', f => !/^(ja|en)-/.test(f)]]) { const files = all.filter(fits).map(f => [f.slice(0, -4), fs.readFileSync(`${dir}/${f}`)]), list = Buffer.from(JSON.stringify(files.map(([n, b]) => [n, b.length]))), size = Buffer.alloc(4); size.writeUInt32LE(list.length);
  const data = Buffer.concat([size, list, ...files.map(([, b]) => b)]); fs.writeFileSync(new URL(`../assets/sound/${out}.bin`, import.meta.url), data); console.log(out, files.length, 'sounds', data.length, 'bytes'); }
