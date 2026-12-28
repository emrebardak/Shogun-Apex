// The circuit in numbers: where its buildings stand, and which trees are cut so that you can see across the track. No graphics in here.
import { noise } from './land.js';
export const RING = [{ name: 'stand', s: 752, side: 1, clear: [-24, -14, -4, 6, 16, 26].map(a => [a, 7, 8]) }, ...[[186, -1], [358, 1], [540, 1], [884, 1]].map(([s, side]) => ({ name: 'post', s, side, clear: [[0, 3.6, 2.6], [-3 * side, 3.8, 1.2]] }))]; // clear: [metres along the track, metres outside the barrier, radius]
export const ringSpots = road => RING.map(p => ({ ...p, clear: p.clear.map(([a, e, r]) => { const q = road.point(p.s + a, p.side * (road.halfAt(p.s + a) + e)); return [q[0], q[2], r]; }) }));
export const inside = (road, x, z) => { let n = false; for (let i = 0, j = road.N - 1; i < road.N; j = i++) if (road.z[i] > z !== road.z[j] > z && x < (road.x[j] - road.x[i]) * (z - road.z[i]) / (road.z[j] - road.z[i]) + road.x[i]) n = !n; return n; };
// Inside the loop only a few low trees stay, in groups. Outside, the forest stands back from the barrier
export function thin(P, road, land) {
  const far = t => land.legs(t[0], t[2]).reduce((m, l) => Math.min(m, l.e), 99), keep = t => inside(road, t[0], t[2]) ? t[5] > 1 && noise(t[0] * 0.045, t[2] * 0.045) > 0.62 : t[5] > 4 || far(t) > 9;
  return { ...P, cherry: P.cherry.filter(keep), close: P.close.filter(keep), away: P.away.filter(keep) }; }
