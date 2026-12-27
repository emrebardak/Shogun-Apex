// Every text in the code has a Turkish version. Texts pass through t(), row() or w() (w only marks them).
import fs from 'node:fs'; import assert from 'node:assert/strict';
const read = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), main = read('main.js'), all = main + read('game/game.js') + read('game/run.js'), TR = new Function('return ' + read('ui/lang.js').match(/TR = (\{[\s\S]*?\n\});/)[1])();
const lists = [...main.matchAll(/(?:PLACES = |const \[k, v\] of )(\[\[.*?\]\])/g)].map(m => m[1]), used = new Set([...all.matchAll(/\b(?:t|row|w)\('([^']+)'/g)].map(m => m[1])); assert.equal(lists.length, 2); for (const m of lists[0].matchAll(/'([^']+)'/g)) used.add(m[1]); for (const m of lists[1].matchAll(/, '([^']+)'\]/g)) used.add(m[1]);
assert.ok(used.size > 70, String(used.size)); for (const s of used) assert.ok(TR[s], 'no Turkish for: ' + s); for (const s in TR) assert.ok(used.has(s), 'not used any more: ' + s); console.log('lang ok', used.size);
