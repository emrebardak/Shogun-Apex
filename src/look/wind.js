// Gusts of wind. One wave at a time runs over the mountain; grass, trees, petals and sound all ask the same rule.
import { U } from './pixel.js';
const X = 0.832, Z = 0.555, SPEED = 13, smooth = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export const WAY = [X, Z]; // where the wind blows to
let wait = 3, end = 0;
export function gustAt(x, z) { const g = U.uGust.value; if (g.y === 0) return 0; const a = z * X - x * Z, d = g.x - x * X - z * Z + Math.sin(a * 0.09) * 5 + Math.sin(a * 0.23) * 2; return g.y * smooth(0, 9, d) * (1 - smooth(14, 46, d)); } // the same as gust() in pixel.js
export function blow(p, dt) { const g = U.uGust.value, here = p.x * X + p.z * Z; if (wait > 0) { wait -= dt; if (wait <= 0) { g.x = here - 75; g.y = 0.55 + Math.random() * 0.45; end = here + 170; } } else { g.x += SPEED * dt; if (g.x > end || g.x < here - 260) { g.y = 0; wait = 4 + Math.random() * 9; } } }
