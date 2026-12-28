// The map screen: every map has a picture for every theme, and a remembered map that is not known falls back
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { MAPS, THEMES, chosen } from '../src/ui/maps.js';
assert.equal(THEMES.length, 6); for (const map in MAPS) for (const [season, sky] of THEMES) { const f = fs.readFileSync(new URL(`../assets/maps/${map}-${season}-${sky}.webp`, import.meta.url)); assert.equal(f.toString('latin1', 8, 12), 'WEBP'); assert.ok(f.length < 40000, `${map} ${season} ${sky}: ${f.length}`); }
for (const k in MAPS) assert.equal(chosen(k), k); for (const k of ['toString', '', null, undefined]) assert.equal(chosen(k), 'haruna', String(k)); console.log('maps ok');
