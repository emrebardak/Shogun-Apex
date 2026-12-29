// A run as text, for the browser's memory and the leaderboard. No graphics in here: the server reads runs with the same code.
const { min, max, atan2, sin, cos, floor, ceil } = Math, STEP = 0.1; export const KEEP = ['x', 'z', 's', 'a', 'wheel', 'v', 'brake'], N = KEEP.length; // STEP: most s between two saved moments
export const LONGEST = 14 * 60; // s. A longer run is not saved: the tape forgets its beginning

// Its time, then the car about every tenth of a second, evenly from start to finish. from: the moment on the tape when the clock started
export function packRun(tape, from, time) {
  time = Math.fround(time); // as it is saved, or reading can count one moment more and refuse the run
  const c = {}, out = [time], n = max(1, ceil(time / STEP)); for (let i = 0; i <= n; i++) { tape.at(from + time * i / n, c, {}, {}); for (const k of KEEP) out.push(c[k]); }
  let s = ''; for (const b of new Uint8Array(Float32Array.from(out).buffer)) s += String.fromCharCode(b); return btoa(s);
}
// The numbers of a saved run, or null: nothing saved, or not a run
export function unpackRun(text) {
  try { const s = atob(text), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const f = new Float32Array(b.buffer), time = f[0], n = (f.length - 1) / N; return time > 0 && time <= LONGEST && n >= 2 && n === ceil(time / STEP) + 1 && f.every(Number.isFinite) ? { f, time, n } : null; } catch { return null; }
}
export function readRun(text) {
  const run = unpackRun(text); if (!run) return null; const { f, time, n } = run, step = time / (n - 1); let j = 0;
  return { time, at(when, c) { const q = max(0, min(n - 1.001, when / step)), i = floor(q), k = q - i, a = 1 + i * N; KEEP.forEach((name, m) => { const p = f[a + m], d = f[a + N + m] - p; c[name] = p + (name === 'a' ? atan2(sin(d), cos(d)) : d) * k; }); return c; },
    when(s) { const S = i => f[1 + i * N + 2]; while (j < n - 2 && S(j + 1) < s) j++; while (j > 0 && S(j) > s) j--; const d = S(j + 1) - S(j); return min(time, (j + (d > 0 ? max(0, min(1, (s - S(j)) / d)) : 0)) * step); } }; // when: how long the ghost needed to that place
}
