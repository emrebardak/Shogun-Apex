// Every text in the code has a Turkish version.
import fs from 'node:fs'; import assert from 'node:assert/strict';
const src = new URL('../src/', import.meta.url), files = fs.readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js')), all = files.map(f => fs.readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8')), lang = all[files.findIndex(f => f.endsWith('lang.js'))];
const TR = new Function('return ' + lang.match(/TR = (\{[\s\S]*?\n\});/)[1])(), used = new Set(all.filter(s => s !== lang).flatMap(s => [...s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g), ...s.matchAll(/\brow\('([^']+)'/g)].map(m => m[1]))); for (const s of ['Throttle, brake, steer', 'Handbrake', 'Gear up, down', 'Clutch kick', 'Back on the road', 'Pause', 'Hide this', 'Parking area', 'Section', 'Hairpins']) used.add(s);
assert.ok(used.size > 15); for (const s of used) assert.ok(TR[s], 'no Turkish for: ' + s); console.log('lang ok');
