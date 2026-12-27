// Tyre smoke: up to 256 round puffs, shaded like balls and broken into dots at the edge. One draw call.
//   update(c, dt) once per picture, c is the car (see src/drift/drift.js); clear() when the car was put somewhere else; level = 'light', 'medium' or 'dense' at any time.
// Not THREE.Points like the spray of the waterfall: a point vanishes at once when its middle leaves the picture, and these are large.
import * as THREE from '../../lib/three.module.min.js'; import { HEAD, U, ID } from './pixel.js'; import { gustAt, WAY } from './wind.js';
export const MOST = 256, LEVELS = { light: [0.35, 0.72, 0.75], medium: [0.65, 0.86, 0.88], dense: [1, 1, 1] }; // how many puffs, how solid, how large
 const { min, max, sin, cos, exp, hypot, random } = Math;
const RATE = 45, BACK = 1.25, HALF = 0.75, GROW = 0.9, LIFE = 1.7, JUMP = 4, TAIL = 2.1; // puffs a second and wheel; rear wheels behind and beside the middle; seconds; m in one picture; m to the brake lights

export function makeSmoke(scene) {
  const at = new Float32Array(MOST * 4), look = new Float32Array(MOST * 4), ground = new Float32Array(MOST * 3), g = new THREE.InstancedBufferGeometry(), brake = { value: new THREE.Vector4(0, 0, 0, 0) };
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const sent = [['at', at, 4], ['look', look, 4], ['ground', ground, 3]].map(([name, a, n]) => { const b = new THREE.InstancedBufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); return b; }); g.instanceCount = MOST;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uBrake: brake },
    // at: middle and radius. look: how dense, own number, height of the road below, not used. ground: slope of the road in x and z, how strong the puff was made
    vertexShader: `attribute vec4 at, look; attribute vec3 ground; uniform sampler2D uShadow; uniform mat4 uShadowM; varying vec3 vW; flat varying vec4 vAt, vLook; flat varying vec2 vSlope; flat varying float vSun;
      void main(){ vAt = at; vLook = look; vSlope = ground.xy; vSun = 0.0; vec3 o = at.xyz - cameraPosition; float L = length(o); if (at.w <= 0.0 || L < at.w * 0.7) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 size = vec2(textureSize(uShadow, 0)); for (int i = 0; i < 8; i++) { vec3 q = vec3((i & 1) * 2 - 1, (i & 2) - 1, (i & 4) / 2 - 1) * at.w * 0.5; vec4 c = uShadowM * vec4(at.xyz + q, 1.0); vSun += min(c.x, c.y) < 0.0 || max(max(c.x, c.y), c.z) > 1.0 ? 0.125 : 0.125 * step(c.z, texelFetch(uShadow, ivec2(c.xy * size), 0).r); } // how much of it stands in the sun
        vec3 f = o / L, r = normalize(cross(f, vec3(0.0, 1.0, 0.0) + vec3(0.001, 0.0, 0.0))), u = cross(r, f); vW = at.xyz + (r * position.x + u * position.y) * at.w * L / sqrt(max(L * L - at.w * at.w, 0.05 * L * L)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `${HEAD} uniform mat4 projectionMatrix; uniform vec4 uBrake; varying vec3 vW; flat varying vec4 vAt, vLook; flat varying vec2 vSlope; flat varying float vSun;
      void main(){ vec3 d = normalize(vW - cameraPosition), o = cameraPosition - vAt.xyz; float b = dot(o, d), q = dot(o, o) - b * b, R = vAt.w, r = sqrt(max(q, 0.0)) / R; if (r >= 1.0) discard; // the line of sight meets the ball at p
        float deep = sqrt(R * R - q), far = -b; vec3 n = (o + d * (-b - deep)) / R, p; /* n: the true ball, for the light. p: a flatter one, for what is in front. True balls would cut each other along straight lines */ vec2 own = vLook.y * vec2(40.0, 71.0) + n.z * 1.6; float lump = noise(n.xy * 2.6 + own) - 0.5, lump2 = noise(n.yx * 2.6 + own + 9.0) - 0.5; far -= deep * 0.22 + lump * R * 0.35; if (far < 0.45) discard; p = cameraPosition + d * far; n = normalize(n + vec3(lump2, lump, lump2 - lump) * 0.4); // a little uneven, not like glass
        float up = p.y - vLook.z - dot(vSlope, p.xz - vAt.xz), thick = vLook.x * 1.2 * (1.0 - smoothstep(0.58, 1.0, r + lump * 0.32)) * smoothstep(0.0, 0.42, up) * smoothstep(1.3, 3.4, length(o) / R); if (thick < bay()) discard; // dots at the edge, at the road and right in front of the eye
        // each ball: light from the side of the sun and a little from the sky above, in clear steps with a narrow row of dots between them
        float sun = vSun * (1.0 - uWet), behind = smoothstep(0.3, 0.9, dot(d, uSunDir)), dots = (bay() - 0.5) * 0.34, side = dot(n, normalize(uSunDir + vec3(0.0, 0.45, 0.0))), lit = side * 0.5 + 0.5 + lump * 0.3, sky = n.y * 0.5 + 0.5 + lump * 0.36; vec3 c;
        if (behind * sun * smoothstep(0.52, 0.86, r + lump * 0.4) * smoothstep(0.25, 0.8, sky) > 0.5 + dots * 0.2) c = tone(${ID.yellow}, 4.6 + r + dots) * vec3(1.0, 0.9, 0.8); // the sun behind it: a gold edge
        else if (lit * mix(0.55, 1.0, sun) > 0.56 + dots * 0.1) c = tone(${ID.white}, 3.3 + lit * 2.9 + dots) * vec3(1.05, 0.91, 0.8); // in the light
        else c = mix(tone(${ID.white}, 1.9 + sky * 3.0 + dots), tone(${ID.purple}, 2.0 + sky * 3.0 + dots), 0.26) * vec3(1.02, 0.8, 0.9); // in the shade
        float red = uBrake.w * (1.0 - smoothstep(0.5, 2.4, length(p - uBrake.xyz))); if (red > 0.2 + bay() * 0.6) { c = tone(${ID.red}, 3.6 + lit * 2.0); shines = 0.8; }
        vec4 z = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_FragDepth = clamp(z.z / z.w * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(haze(c, p), 1.0); }` })); // alpha 1: no outlines in the smoke
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 3; mesh.name = 'smoke'; scene.add(mesh);

  const age = new Float32Array(MOST).fill(99), life = new Float32Array(MOST).fill(1), full = new Float32Array(MOST), vx = new Float32Array(MOST), vy = new Float32Array(MOST), vz = new Float32Array(MOST), wheels = [{ side: 1, due: 0 }, { side: -1, due: 0.5 }]; let next = 0, alive = 0, born = 0, slope = 0, old = null, level = 'medium', [share, solid, large] = LEVELS.medium;
  function move(i, dt) { const k = i * 4, a = age[i] += dt; if (a >= life[i]) { at[k + 3] = 0; return; } // slows down to the speed of the wind around it, rises a little
    const x = at[k], z = at[k + 2], w = 0.5 + 4.5 * gustAt(x, z), f = exp(-2.4 * dt), run = (1 - f) / 2.4, wx = WAY[0] * w, wz = WAY[1] * w, dx = wx * dt + (vx[i] - wx) * run, dz = wz * dt + (vz[i] - wz) * run, dy = 0.3 * dt + (vy[i] - 0.3) * run; vx[i] = wx + (vx[i] - wx) * f; vz[i] = wz + (vz[i] - wz) * f; vy[i] = 0.3 + (vy[i] - 0.3) * f;
    const q = 1 - min(1, a / GROW), road = ground[i * 3] * dx + ground[i * 3 + 1] * dz, t = a / life[i]; const r = 0.25 + full[i] * (1 - q * q) + 0.1 * a; at[k] += dx; at[k + 1] += dy + road + (r - at[k + 3]) * 0.72; at[k + 2] += dz; at[k + 3] = r; /* it grows upwards, off the road */ look[k] = ground[i * 3 + 2] * (1 - max(0, (t - 0.35) / 0.65) ** 1.5) * min(1, 0.55 + a * 6); look[k + 2] += road; }
  function puff(x, y, z, c, side, amount, late) { const i = next, k = i * 4, s = 0.2 * c.v, out = side * 0.5 + (random() - 0.5) * 2.4; next = (next + 1) % MOST; born++; // the next place always holds the oldest
    age[i] = 0; life[i] = LIFE * (0.8 + random() * 0.4) * (0.75 + 0.25 * amount); full[i] = large * (0.5 + 0.35 * amount) * (0.65 + random() * 0.65); vx[i] = sin(c.h) * s + cos(c.a) * out; vz[i] = cos(c.h) * s - sin(c.a) * out; vy[i] = 0.2 + random() ** 2 * 1.8;
    at[k] = x; at[k + 1] = y + 0.2; at[k + 2] = z; at[k + 3] = 0.25; look[k + 1] = random(); look[k + 2] = y; ground[i * 3] = slope * sin(c.h); ground[i * 3 + 1] = slope * cos(c.h); ground[i * 3 + 2] = solid * (0.6 + 0.4 * amount); move(i, late); }
  return { get level() { return level; }, set level(v) { if (LEVELS[v]) [share, solid, large] = LEVELS[level = v]; },
    get alive() { return alive; }, get born() { return born; },
    clear() { age.fill(99); at.fill(0); old = null; alive = slope = 0; mesh.visible = false; for (const b of sent) b.needsUpdate = true; },
    update(c, dt) {
      for (let i = 0; i < MOST; i++) if (age[i] < life[i]) move(i, dt);
      const back = c.spec?.rear ?? BACK, half = c.spec?.half ?? HALF; const s = sin(c.a), t = cos(c.a), amount = max(0, min(1, (c.slip - 2.5) / 9)), now = wheels.map(w => [c.x - s * back + t * half * w.side, c.z - t * back - s * half * w.side]), gone = old ? hypot(c.x - old.x, c.z - old.z) : 0, jump = !old || gone > JUMP; // put somewhere else: no line of smoke between the two places
      if (jump) slope = 0; else if (gone > 0.02) slope += (max(-0.3, min(0.3, (c.y - old.y) / gone)) * (c.v < 0 ? -1 : 1) - slope) * (1 - exp(-gone)); // how steep the road is along the way
      wheels.forEach((w, i) => { const many = RATE * share * amount * dt; if (!many) return; const [x, z] = now[i], [x0, z0] = jump ? now[i] : old.at[i], y0 = jump ? c.y : old.y; for (w.due += many; w.due >= 1;) { w.due -= 1; const f = 1 - min(1, w.due / many); puff(x0 + (x - x0) * f, y0 + (c.y - y0) * f, z0 + (z - z0) * f, c, w.side, amount, (1 - f) * dt); } }); // each at its own moment between two pictures
      old = { x: c.x, y: c.y, z: c.z, at: now }; brake.value.set(c.x - s * TAIL, c.y + 0.7, c.z - t * TAIL, c.brake); alive = 0; for (let i = 0; i < MOST; i++) if (age[i] < life[i]) alive++; mesh.visible = alive > 0; if (alive) for (const b of sent) b.needsUpdate = true; } };
}
