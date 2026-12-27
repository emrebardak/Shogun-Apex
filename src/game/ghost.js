// The ghost: the fastest run of this car on this road in this season, driven again beside the player. No smoke, no sound, no shadow.
import * as THREE from '../../lib/three.module.min.js'; import { newDrift } from '../drift/drift.js'; import { pose } from '../drift/car-model.js'; import { HEAD, ID, U } from '../look/pixel.js';
const { min, max, atan2, sin, cos, hypot, floor, ceil } = Math, STEP = 0.1, KEEP = ['x', 'z', 's', 'a', 'wheel', 'v', 'brake'], N = KEEP.length; // STEP: most s between two saved moments
export const LONGEST = 14 * 60; // s. A longer run is not saved: the tape forgets its beginning

// A run as text for the browser's memory: its time, then the car about every tenth of a second, evenly from start to finish. from: the moment on the tape when the clock started
export function packRun(tape, from, time, kind) {
  const c = newDrift(0, 0, 0, 0, kind), out = [time]; const n = max(1, ceil(time / STEP)); for (let i = 0; i <= n; i++) { tape.at(from + time * i / n, c, {}, {}); for (const k of KEEP) out.push(c[k]); }
  let s = ''; for (const b of new Uint8Array(Float32Array.from(out).buffer)) s += String.fromCharCode(b); return btoa(s);
}
export function readRun(text) { // null: nothing saved, or not a run
  try { const f = new Float32Array(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer), time = f[0], n = (f.length - 1) / N; if (!(time > 0 && time <= LONGEST) || n < 2 || n !== ceil(time / STEP) + 1 || !f.every(Number.isFinite)) return null; const step = time / (n - 1); let j = 0;
    return { time, at(when, c) { const q = max(0, min(n - 1.001, when / step)), i = floor(q), k = q - i, a = 1 + i * N; KEEP.forEach((name, m) => { const p = f[a + m], d = f[a + N + m] - p; c[name] = p + (name === 'a' ? atan2(sin(d), cos(d)) : d) * k; }); return c; },
      when(s) { const S = i => f[1 + i * N + 2]; while (j < n - 2 && S(j + 1) < s) j++; while (j > 0 && S(j) > s) j--; const d = S(j + 1) - S(j); return min(time, (j + (d > 0 ? max(0, min(1, (s - S(j)) / d)) : 0)) * step); } }; } catch { return null; } // when: how long the ghost needed to that place
}

// The car as one shape in one colour: a single draw call in place of 40. Taken from the player's own car as it looks now, so nothing is loaded. hub: the middle of the wheel a corner belongs to, and 1 at the back, 2 at the front, 0 on the body
function melt(root) {
  root.updateMatrixWorld(true); const pos = [], nor = [], hub = [], idx = [], M = new THREE.Matrix4(), T = new THREE.Matrix3(), v = new THREE.Vector3(), W = /^wheel_/;
  root.traverseVisible(o => { if (!o.isMesh) return; let top = o; while (top.parent !== root) top = top.parent; if (/^caliper_/.test(top.name)) return; // top: a wheel, or the body
    const wheel = W.test(top.name), h = wheel ? [...top.position, top.name[6] === 'F' ? 2 : 1] : [0, 0, 0, 0], g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, base = pos.length / 3; M.copy(top.matrixWorld).invert().multiply(o.matrixWorld); T.getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) { pos.push(...v.fromBufferAttribute(P, i).applyMatrix4(M)); nor.push(...v.fromBufferAttribute(Q, i).applyMatrix3(T).normalize()); hub.push(...h); } const flip = M.determinant() < 0, n = g.index ? g.index.count : P.count, at = i => base + (g.index ? g.index.getX(i) : i); for (let i = 0; i < n; i += 3) idx.push(at(i), at(flip ? i + 2 : i + 1), at(flip ? i + 1 : i + 2)); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('hub', new THREE.Float32BufferAttribute(hub, 4)); out.setIndex(idx); out.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 3); return out;
}

export function makeGhosts(scene, road, models) {
  const thick = { value: 0.5 }, turn = { value: new THREE.Vector2() }, look = new THREE.ShaderMaterial({ uniforms: { ...U, thick, turn }, vertexShader: `uniform vec3 uLight; uniform vec2 turn; attribute vec4 hub; varying float vT; // turn: how far the wheels rolled, how far the front ones steer
      void main(){ vec3 p = position, n = normal; if (hub.w > 0.5) { float s = sin(turn.x), c = cos(turn.x); mat3 R = mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); if (hub.w > 1.5) { s = sin(turn.y); c = cos(turn.y); R = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c) * R; } p = R * p + hub.xyz; n = R * n; }
        vT = 3.4 + 1.7 * dot(normalize(mat3(modelMatrix) * n), uLight); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `${HEAD} uniform float thick; varying float vT; void main(){ if (bay() > thick) discard; gl_FragColor = vec4(tone(${ID.teal}, vT), 1.0); }` }); // every second point is left out, so the road shows through. Alpha 1: no outlines
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), look), shapes = {}; mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(9, 3)); mesh.visible = false; scene.add(mesh); // here from the start, so its shader is made behind the loading screen
  let run = null, c = null, seen = false; const hide = () => { seen = mesh.visible = false; };
  return { hide, mesh, get run() { return run; }, get car() { return seen ? c : null; }, // car: for the map, null while it is not there
    load(text, kind) { hide(); run = readRun(text); if (!run) return; c = newDrift(0, 0, 0, 0, kind); const parts = JSON.stringify(models[kind].on), old = shapes[kind]; if (old?.parts !== parts) { old?.shape.dispose(); shapes[kind] = { parts, shape: melt(models[kind].root) }; } mesh.geometry = shapes[kind].shape; },
    show(time, me, eye, dt) { // time: on the clock of the run. me, eye: the player's car and the camera, the ghost gets thin near them
      if (!run || time > run.time + 1) return hide(); run.at(time, c); seen = true; const near = min(hypot(c.x - me.x, c.z - me.z), hypot(c.x - eye.x, c.z - eye.z)); mesh.visible = near < 300; if (!mesh.visible) return; // far away only the map shows it
      const q = road.find(c.x, c.z, c.s); c.d = q.d; c.y = road.height(q.s, q.d); thick.value = 0.13 + 0.5 * max(0, min(1, (near - 2) / 3)); turn.value.set((turn.value.x + c.v / c.spec.tyre * dt) % 6.2832, c.wheel); pose(mesh, c, road); mesh.updateMatrixWorld(true); } };
}
