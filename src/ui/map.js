// The small round map at the bottom left. Where the car drives is always up, so a bend to the left goes to the left on it
import { small } from '../drift/hud.js'; import { PITS, pitLane } from '../rules/road.js';
const { PI, sin, cos, min, hypot } = Math, SIZE = 124, MID = SIZE / 2, DOWN = 86, PIECE = 200, INK = '#1b1424', PLUM = '#43335c', LILAC = '#8f7bab', CREAM = '#ffeccb', SUN = '#ff9a4a'; // DOWN: the car stands below the middle, to show more of the road ahead

// The first four numbers of a canvas transform: metres east and south become pixels right and down, with direction h up
export const turned = (h, k = 1) => [-k * cos(h), -k * sin(h), k * sin(h), -k * cos(h)];

export function makeMap(road) {
  const map = small('map', SIZE, SIZE), g = map.el.getContext('2d'), city = road.city, SCALE = city ? 0.23 : 0.36 /* pixels for a metre: the city has streets on all sides, so more of it is shown */, FAR = DOWN / SCALE + PIECE / 2, end = road.loop ? road.length : road.length - 1; map.el.style.left = '20px'; map.el.style.bottom = '16px';
  const line = (from, to) => { const out = []; for (let a = from; a < to; a += PIECE) { const path = new Path2D(), b = min(to, a + PIECE); for (let s = a; ; s = min(b, s + 4)) { const q = road.point(s, 0); path.lineTo(q[0], q[2]); if (s >= b) break; } out.push({ path, mid: road.point((a + b) / 2, 0) }); } return out; }, all = city ? [] : line(0, end), pits = new Path2D(); if (road.loop) for (let s = PITS.s0; s <= PITS.s1; s += 2) { const q = road.point(s, pitLane(s)); pits.lineTo(q[0], q[2]); } /* in pieces: only those near the car are drawn, the whole road costs 1 ms more */ let run = null, way, goal;
  // The city: river, streets, and in orange the raised roads. Each [pieces, width in pixels, colour]
  const cut = L => { const out = []; for (let i = 0; i < L.length - 1; i += 40) { const path = new Path2D(), Q = L.slice(i, i + 41); for (const q of Q) path.lineTo(q[0], q[1]); const m = Q[Q.length >> 1]; out.push({ path, mid: [m[0], 0, m[1]] }); } return out; }, high = s => s.kind !== 'hill' && s.line.some(p => p[2] > 0), net = city && [[cut(city.river), 10, '#3f6ea8'], ...[[s => !high(s), 3, CREAM], [high, 3, SUN]].map(([f, wide, color]) => [city.streets.filter(f).flatMap(s => cut(s.line)), wide, color])];
  return { el: map.el, update(c, r, ghost) { // the car, the run, and the ghost if there is one
    if (r !== run) { run = r; way = road.loop || city ? all : line(r.from, min(r.to, end)); goal = r.to < road.end ? road.point(r.to, 0) : null; }
    const [a, b, d, e] = turned(c.h, SCALE), put = (x, z) => [MID + a * (x - c.x) + d * (z - c.z), DOWN + b * (x - c.x) + e * (z - c.z)], draw = (pieces, wide, color) => { g.lineWidth = wide / SCALE; g.strokeStyle = color; for (const p of pieces) if (hypot(p.mid[0] - c.x, p.mid[2] - c.z) < FAR) g.stroke(p.path); };
    map.clear(); map.disc(MID, MID, MID - 1); g.save(); g.beginPath(); g.arc(MID, MID, MID - 5, 0, 2 * PI); g.clip(); g.lineJoin = g.lineCap = 'round';
    g.setTransform(a, b, d, e, ...put(0, 0)); if (city) for (const n of net) draw(...n); else if (way !== all) draw(all, 4, LILAC); else { g.lineWidth = 3 / SCALE; g.strokeStyle = LILAC; g.stroke(pits); } draw(way, 5, CREAM); g.resetTransform();
    if (goal) { const [x, y] = put(goal[0], goal[2]); g.fillStyle = INK; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = SUN; g.fillRect(x - 4, y - 4, 8, 8); }
    if (ghost) { const [x, y] = put(ghost.x, ghost.z); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 7, 0, 2 * PI); g.fill(); g.fillStyle = LILAC; g.beginPath(); g.arc(x, y, 5, 0, 2 * PI); g.fill(); }
    g.restore(); map.arc(MID, MID, MID - 3, 0, 2 * PI, 3, PLUM);
    g.save(); g.translate(MID, DOWN); g.rotate(c.h - c.a); g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 7); g.lineTo(0, 4); g.lineTo(-7, 7); g.closePath(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = SUN; g.fill(); g.restore(); map.show(); // the arrow is the nose: in a drift it points into the bend
  } };
}
