// The ghost: the fastest run of this car on this road in this season, driven again beside the player, see-through or as a real car. No smoke, no sound.
import * as THREE from '../../lib/three.module.min.js'; import { newDrift } from '../drift/drift.js'; import { pose } from '../drift/car-model.js'; import { HEAD, ID, U, pixelate } from '../look/pixel.js'; import { makeTail } from '../look/tail.js'; import { LINES } from '../look/seams.js';
const { min, max, atan2, sin, cos, hypot, floor, ceil } = Math, STEP = 0.1, KEEP = ['x', 'z', 's', 'a', 'wheel', 'v', 'brake'], N = KEEP.length; // STEP: most s between two saved moments
export const LONGEST = 14 * 60; // s. A longer run is not saved: the tape forgets its beginning

// A run as text for the browser's memory: its time, then the car about every tenth of a second, evenly from start to finish. from: the moment on the tape when the clock started
export function packRun(tape, from, time, kind) {
  time = Math.fround(time); // as it is saved, or reading can count one moment more and refuse the run
  const c = newDrift(0, 0, 0, 0, kind), out = [time]; const n = max(1, ceil(time / STEP)); for (let i = 0; i <= n; i++) { tape.at(from + time * i / n, c, {}, {}); for (const k of KEEP) out.push(c[k]); }
  let s = ''; for (const b of new Uint8Array(Float32Array.from(out).buffer)) s += String.fromCharCode(b); return btoa(s);
}
export function readRun(text) { // null: nothing saved, or not a run
  try { const f = new Float32Array(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer), time = f[0], n = (f.length - 1) / N; if (!(time > 0 && time <= LONGEST) || n < 2 || n !== ceil(time / STEP) + 1 || !f.every(Number.isFinite)) return null; const step = time / (n - 1); let j = 0;
    return { time, at(when, c) { const q = max(0, min(n - 1.001, when / step)), i = floor(q), k = q - i, a = 1 + i * N; KEEP.forEach((name, m) => { const p = f[a + m], d = f[a + N + m] - p; c[name] = p + (name === 'a' ? atan2(sin(d), cos(d)) : d) * k; }); return c; },
      when(s) { const S = i => f[1 + i * N + 2]; while (j < n - 2 && S(j + 1) < s) j++; while (j > 0 && S(j) > s) j--; const d = S(j + 1) - S(j); return min(time, (j + (d > 0 ? max(0, min(1, (s - S(j)) / d)) : 0)) * step); } }; } catch { return null; } // when: how long the ghost needed to that place
}

// Ghosts that come with the game: runs of its maker, in assets/ghosts. Everybody races them until an own run is faster. To add one, copy the text of touge-ghost-(name) from the browser into a file
export const GIVEN = ['run-upper-r34-snow'];
export const faster = (a, b) => { const p = readRun(a), q = readRun(b); return p && (!q || p.time <= q.time) ? a : q ? b : null; };

// The car as one shape: a single draw call in place of 40. Its colours stand in its corners, colours[0] and [1] take the place of the paint. Taken from the player's own car as it looks now, so nothing is loaded. hub: the middle of the wheel a corner belongs to, and 1 at the back, 2 at the front, 0 on the body. lamp: 1 for the rear lights, 2 for the headlights. skin: see seams.js
function melt(root, colours) {
  root.updateMatrixWorld(true); const pos = [], nor = [], hub = [], col = [], lamp = [], skin = [], idx = [], tint = new THREE.Color(), M = new THREE.Matrix4(), T = new THREE.Matrix3(), v = new THREE.Vector3(), W = /^wheel_/;
  root.traverseVisible(o => { if (!o.isMesh) return; let top = o; while (top.parent !== root) top = top.parent; if (/^caliper_/.test(top.name)) return; // top: a wheel, or the body
    const wheel = W.test(top.name), h = wheel ? [top.position.x, top.userData.rest ?? top.position.y, top.position.z, top.name[6] === 'F' ? 2 : 1] : [0, 0, 0, 0], g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, base = pos.length / 3, name = o.material.name, own = name === 'paint' ? colours[0] : name === 'paint_2' && colours[1], light = +(name === 'light_tail') + 2 * (name === 'light_head'); own ? tint.set(own) : tint.copy(o.material.color); M.copy(top.matrixWorld).invert().multiply(o.matrixWorld); T.getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) { pos.push(...v.fromBufferAttribute(P, i).applyMatrix4(M)); nor.push(...v.fromBufferAttribute(Q, i).applyMatrix3(T).normalize()); hub.push(...h); col.push(tint.r, tint.g, tint.b); lamp.push(light); skin.push(g.attributes.skin?.getX(i) || 0); } const flip = M.determinant() < 0, n = g.index ? g.index.count : P.count, at = i => base + (g.index ? g.index.getX(i) : i); for (let i = 0; i < n; i += 3) idx.push(at(i), at(flip ? i + 2 : i + 1), at(flip ? i + 1 : i + 2)); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('hub', new THREE.Float32BufferAttribute(hub, 4)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); out.setAttribute('lamp', new THREE.Float32BufferAttribute(lamp, 1)); out.setAttribute('skin', new THREE.Float32BufferAttribute(skin, 1)); out.setIndex(idx); out.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 3); return out;
}

export function makeGhosts(scene, road, models) {
  const thick = { value: 0.5 }, turn = { value: new THREE.Vector2() }, stop = { value: 0 }, ROLL = `float s = sin(turn.x), c = cos(turn.x); mat3 R = mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); if (hub.w > 1.5) { s = sin(turn.y); c = cos(turn.y); R = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c) * R; }`, rgb = h => `vec3(${new THREE.Color(h).toArray().map(v => v.toFixed(3))})`; // turn: how far the wheels rolled, how far the front ones steer
  const real = pixelate(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), { neon: false, uniforms: { thick, turn, stop }, head: LINES.head, vary: LINES.vary + 'attribute vec4 hub; attribute float lamp; varying float vLamp; uniform vec2 turn; uniform float thick, stop;', color: 'if (bay() > thick) discard;',
    bend: `${LINES.bend} vLamp = lamp; if (hub.w > 0.5) { ${ROLL} transformed = R * transformed + hub.xyz; vNormal = normalize(normalMatrix * (R * objectNormal)); }`, seat: `${LINES.seat} if (vLamp > 0.5) { totalEmissiveRadiance = vLamp > 1.5 ? ${rgb('#ffe9b0')} * 0.7 : ${rgb('#ff2010')} * mix(0.25, 1.6, stop); glow = dot(totalEmissiveRadiance, vec3(0.4)); }` }); // the same light and outlines as every car
  const look = new THREE.ShaderMaterial({ uniforms: { ...U, thick, turn }, vertexShader: `uniform vec3 uLight; uniform vec2 turn; attribute vec4 hub; varying float vT;
      void main(){ vec3 p = position, n = normal; if (hub.w > 0.5) { ${ROLL} p = R * p + hub.xyz; n = R * n; }
        vT = 3.4 + 1.7 * dot(normalize(mat3(modelMatrix) * n), uLight); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `${HEAD} uniform float thick; varying float vT; void main(){ if (bay() > thick) discard; gl_FragColor = vec4(tone(${ID.teal}, vT), 1.0); }` }); // every second point is left out, so the road shows through. Alpha 1: no outlines
  const none = new THREE.BufferGeometry(), shapes = {}, [thin, solid] = [look, real].map(m => { const o = new THREE.Mesh(none, m); o.visible = false; o.receiveShadow = m === real; scene.add(o); return o; }); for (const k of ['position', 'normal']) none.setAttribute(k, new THREE.Float32BufferAttribute(9, 3)); /* without a normal another shader would be made, and that one fails */ // here from the start, so their shaders are made behind the loading screen
  const tail = makeTail(Object.values(models)[0].root, () => thick.value * stop.value * 1.6); solid.add(tail);
  let run = null, c = null, seen = false; const light = new THREE.Color(); const hide = () => { seen = thin.visible = solid.visible = false; U.uRival.value.elements.fill(0); };
  const shape = (kind, colours) => { const parts = JSON.stringify([models[kind].on, colours]), old = shapes[kind]; if (old?.parts !== parts) { old?.shape.dispose(); const { root } = models[kind], seen = root.visible; root.visible = true; /* melt leaves out what is hidden */ shapes[kind] = { parts, shape: melt(root, colours) }; root.visible = seen; } return shapes[kind].shape; }; // the car as it looks now, also for its shadow
  return { hide, thin, solid, shape, get run() { return run; }, get car() { return seen ? c : null; }, // car: for the map, null while it is not there
    load(text, kind, colours, neon) { hide(); run = readRun(text); if (!run) return; light.set(neon || '#000000'); c = newDrift(0, 0, 0, 0, kind); thin.geometry = solid.geometry = shape(kind, colours); tail.geometry = models[kind].tail.geometry; },
    show(time, me, eye, dt, full) { // full: a real car. time: on the clock of the run. me, eye: the player's car and the camera, the ghost gets thin near them
      hide(); if (!run || time > run.time + 1) return; run.at(time, c); seen = true; const near = min(hypot(c.x - me.x, c.z - me.z), hypot(c.x - eye.x, c.z - eye.z)); const mesh = full ? solid : thin; if (near > 300 || full && near < 1.5) return; mesh.visible = true; // far away only the map shows it, and two real cars never stand inside each other
      const q = road.find(c.x, c.z, c.s); c.d = q.d; c.y = road.height(q.s, q.d); thick.value = full ? min(1, (near - 1.5) / 1.1) : 0.13 + 0.5 * max(0, min(1, (near - 2) / 3)); stop.value = +(c.brake > 0.1); turn.value.set((turn.value.x + c.v / c.spec.tyre * dt) % 6.2832, c.wheel); pose(mesh, c, road); mesh.updateMatrixWorld(true); if (full) { U.uRivalNeon.value.set(light.r, light.g, light.b, thick.value); U.uRival.value.copy(mesh.matrixWorld).invert(); } } };
}
