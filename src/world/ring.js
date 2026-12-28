// The circuit in numbers: where its buildings stand, so that no tree grows there. No graphics in here.
export const RING = [];
export function ringSpots(road) { return RING.map(p => ({ ...p, clear: p.clear.map(([a, e, r]) => { const q = road.point(p.s + a, p.side * (road.halfAt(p.s + a) + e)); return [q[0], q[2], r]; }) })); }
export const poles = () => [];
