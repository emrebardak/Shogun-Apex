// When to draw. A screen calls 60 to 240 times a second; drawing at every second or third call, always the same number, looks smoother than drawing as often as possible with some pictures late.
//   due(now) once per call of requestAnimationFrame: true when a picture should be drawn now
const LEAST = 11.5, MOST = 21, ROUND = 90, LATE = 0.12, TRY = 25000; // ms between pictures, at least and at most; pictures that are judged together; share that may be late; ms until the faster step is tried again
// slowest: replaces MOST. coarser(n): asked when n rounds one after the other were late. True: it helps in its own way, so no slower step yet
export function makePace({ slowest = MOST, coarser = () => false } = {}) {
  let last = -1e9, call = 0, screen = 0, step = 1, drawn = 0, late = 0, rest = TRY, until = 0, bad = 0; const gaps = [];
  const least = () => Math.max(1, Math.ceil(LEAST / screen - 0.05)), most = () => Math.max(least(), Math.floor(slowest / screen + 0.05));
  return { get step() { return step; }, get screen() { return screen; }, due(now) {
    const gap = now - call; call = now; if (gap > 2 && gap < 60) { gaps.push(gap); if (gaps.length >= (screen ? 120 : 24)) { const beat = gaps.sort((a, b) => a - b)[gaps.length >> 2]; gaps.length = 0; if (!screen || beat < screen * 0.8) { screen = beat; step = least(); } } } // the beat of the screen, measured before anything is drawn: later a busy graphics card makes the gaps longer. A slower screen needs no new measure, every call then counts as several beats
    if (!screen) return false;
    const beats = Math.round((now - last) / screen); if (beats < step) return false; last = now; if (beats > step + 20) return true; /* was hidden or paused */ drawn++; late += beats > step;
    if (drawn >= ROUND) { bad = late > ROUND * LATE ? bad + 1 : 0; if (bad && coarser(bad)) { if (bad > 1) bad = 0; } else if (bad && step < most()) { step++; until = now + rest; rest = Math.min(4 * TRY, rest * 2); } else if (step > least() && now > until) step--; drawn = late = 0; } return true; } };
}
