// The finished ground of the coast road, so the browser need not make it: node tools/bake-ground.mjs. Again after every change of the land in src/rules/coast.js; tests/coast.test.mjs says when it is old
import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; import { makeCoast } from '../src/rules/coast.js';
const data = gzipSync(Buffer.from(makeCoast().net.packed), { level: 9 }); fs.writeFileSync(new URL('../assets/coast/ground.bin', import.meta.url), data); console.log(`ground.bin: ${data.length} bytes`);
