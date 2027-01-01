// Which sound and which spoken line an event of the drift points gets, and when she is quiet: section 5 of docs/DRIFT-SCORE-PLAN.md. No sound in here, so tests can use it.
const LETTERS = ['a', 'b'], UP = Object.fromEntries(Array.from({ length: 18 }, (_, i) => 15 + i * 5).map(k => [`up${k}`, k <= 50 || k === 100 ? LETTERS.map(x => `up${k}${x}`) : [`up${k}`]])), many = (what, n) => [what, Array.from({ length: n }, (_, i) => what + (i + 1))];
export const LINES = { ...UP, ...Object.fromEntries([many('kiss', 3), many('switch', 3), many('snap', 3), many('flow', 2), many('big', 3), many('bump', 2), many('crash', 3), many('spin', 3)]) };
export const BIG = 5000, QUIET = 10, SOON = 0.6, MUCH = 1000, WAIT = 1.2, APART = 0.12; // points of a large bank; s between two lines, and before the two that are too good to miss, x10 and a large bank; points that must be lost before she says something; s that a kiss, a medium hit or a large bank may wait for its turn, and between two sounds
const SOUND = { snap: 'snap', medium: 'medium', lost: 'lost' }, FIRST = ['lost', 'bank', 'step', 'medium', 'snap'], NOTES = [0, 2, 5, 7, 9, 12, 14, 17]; // the owner chose no sound for a switch and for points that are safe

// say(name): speaks a line and returns how long it is, 0 when there is none. cut(): she stops at once. play(name, speed): a short sound
export function makeCheer({ say, cut, play }, random = Math.random) {
  let free = -Infinity, old = '', wish = '', till = 0, turn = 0, heard = -9;
  function speak(what, now, must) { if (!must && now < free + (what === 'up100' || what === 'big' ? SOON : QUIET)) return false; const all = LINES[what].filter(k => k !== old), k = all[Math.floor(random() * all.length)]; if (!k) return false; const long = say(k); if (!long) return false; old = k; free = now + long; return true; }
  function sound(news, now) { for (const what of FIRST) for (const e of news) { if (e.what !== what) continue; const top = what === 'step' && e.points === 10, name = what === 'bank' ? e.points >= BIG && 'big' : what === 'step' ? top ? 'ten' : Number.isInteger(e.points) && 'note' : SOUND[what]; if (!name || now < heard + APART && what !== 'lost') continue; heard = now; play(name, name === 'note' ? 2 ** (NOTES[e.points - 2] / 12) : 1); return; } } // one at a time, the more important one
  return { hear(news, now) { // call it in every picture, also without news
    sound(news, now); for (const e of news) if (e.what === 'lost') { wish = ''; if (e.why === 'reset') continue; cut(); if (e.points >= MUCH) speak(e.why === 'spin' ? 'spin' : 'crash', now, true); return; }
    if (wish && (now > till || speak(wish, now))) wish = '';
    for (const e of news) { const later = e.what === 'kiss' ? 'kiss' : e.what === 'medium' ? 'bump' : e.what === 'bank' && e.points >= BIG ? 'big' : ''; if (later) { if (!speak(later, now)) { wish = later; till = now + WAIT; } } else if (e.what === 'step') speak(`up${e.points * 10}`, now); else if (['switch', 'snap', 'flow'].includes(e.what)) { if (turn % 3) turn++; else if (speak(e.what, now)) turn++; } }
  }, rest() { wish = ''; free = -Infinity; } };
}
