// The same road driven from its other end. Everything that asks it for places keeps counting upwards: s is then metres from the end, d metres to the left of a car that drives this way. Nothing else has to know about it.
export function bothWays(R) {
  let on = false; const L = R.length, u = s => on ? L - s : s, e = v => on ? -v : v, q = p => p && on ? { s: L - p.s, d: -p.d } : p;
  return { ...R, road: R, turn(back) { on = !!back; }, get back() { return on; }, get start() { return u(R.start); }, // road: the one below, always from its own start. park, bridge and the lists of numbers stay in its metres too
    val: (a, s) => a === R.tilt || a === R.bend ? e(R.val(a, u(s))) : R.val(a, u(s)), dir: s => { const t = R.dir(u(s)); return on ? [-t[0], -t[1]] : t; }, height: (s, d) => R.height(u(s), e(d)), point: (s, d = 0) => R.point(u(s), e(d)), slope: s => e(R.slope(u(s))), bendAt: s => e(R.bendAt(u(s))), halfAt: s => R.halfAt(u(s)), trackAt: s => R.trackAt(u(s)),
    find: (x, z, near) => q(R.find(x, z, u(near))), hold: (s, d, m) => q(R.hold(u(s), e(d), m)), local: s => R.local(u(s)), paved: (s, d) => R.paved(u(s), e(d)), kerb: (s, side) => R.kerb(u(s), e(side)), ridge: (s, side) => R.ridge(u(s), e(side)), bump: (s, d, snow) => R.bump(u(s), e(d), snow) };
}
