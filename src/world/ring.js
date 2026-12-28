// The circuit in numbers: where its buildings stand, and which trees are cut so that you can see across the track. No graphics in here.
import { noise, seeded } from './land.js';
export const RING = [{ name: 'stand', s: 752, side: 1, clear: [-24, -14, -4, 6, 16, 26].map(a => [a, 7, 8]) }, ...[[186, -1], [358, 1], [540, 1], [884, 1]].map(([s, side]) => ({ name: 'post', s, side, clear: [[0, 3.6, 2.6], [-3 * side, 3.8, 1.2]] }))]; // clear: [metres along the track, metres outside the barrier, radius]
export const ringSpots = road => RING.map(p => ({ ...p, clear: p.clear.map(([a, e, r]) => { const q = road.point(p.s + a, p.side * (road.halfAt(p.s + a) + e)); return [q[0], q[2], r]; }) }));
export const inside = (road, x, z) => { let n = false; for (let i = 0, j = road.N - 1; i < road.N; j = i++) if (road.z[i] > z !== road.z[j] > z && x < (road.x[j] - road.x[i]) * (z - road.z[i]) / (road.z[j] - road.z[i]) + road.x[i]) n = !n; return n; };
// Inside the loop only a few low trees stay, in groups. Outside, the forest stands back from the barrier. The owner wants few cherry trees here: only some groups stay pink, the others become green trees, maples and cedars
export function thin(P, road, land) {
  const far = t => land.legs(t[0], t[2]).reduce((m, l) => Math.min(m, l.e), 99), keep = t => inside(road, t[0], t[2]) ? t[5] > 1 && noise(t[0] * 0.045, t[2] * 0.045) > 0.62 : t[5] > 4 || far(t) > 9;
  const pink = t => noise(t[0] * 0.02 + 5, t[2] * 0.02) > 0.72, r = seeded(21), other = t => { if (t[5] < 5 || pink(t)) return t; const q = r(), k = q < 0.4 ? 3 : q < 0.68 ? 2 : q < 0.82 ? 4 : inside(road, t[0], t[2]) ? 3 : q < 0.91 ? 0 : 1; return [t[0], t[1] - 0.15, t[2], t[3], t[4] * (k < 3 ? 0.85 : 1), k]; };
  const cherry = P.cherry.filter(keep).map(other), bush = t => t[5] === 1 && !pink(t) ? [...t.slice(0, 5), r() < 0.6 ? 0 : 2] : t;
  return { ...P, cherry: cherry.filter(t => t[5] > 4), close: [...cherry.filter(t => t[5] < 5), ...P.close.filter(keep).map(other)], away: P.away.filter(keep).map(other), shrubs: P.shrubs.map(bush) }; }
