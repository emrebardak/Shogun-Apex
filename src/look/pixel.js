// The pixel art look (WebGL2, Three.js r184). From the game Coralin, changed for one long road at sunset.
// The rule of tones and ramps, and several ramps, come from github.com/aimrdy/dotta-experiments (MIT, see lib/dotta-LICENSE.txt).
import * as THREE from '../../lib/three.module.min.js';

// 1. COLOURS. Each ramp has seven tones, dark to light. Dark ones lean to violet and blue, light ones to yellow.
const hex = s => s.split(' ').map(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)));
export const RAMPS = {
  stone: hex('120f1b 211d2c 373242 53505f 777580 a09fa4 cfcfca'),
  white: hex('1e2229 3b424d 636d7a 8f9aa5 bcc5ca e2e7e6 ffffff'),
  dark: hex('08090d 111318 1c1f27 2b3039 414853 626b76 9da7af'),
  sand: hex('3d2c3a 6a4c50 98735f c0986f dfbf8c f3dcae fdf3d6'),
  bark: hex('140d19 271a29 41303c 604853 82686b a88e85 cfb9a6'),
  wood: hex('13070d 290e14 45181b 662823 8a3f2f b1613f d8925f'),
  clay: hex('190c10 30181b 4f2927 733f35 996048 c18a66 e6bd93'),
  skin: hex('2e1420 5a2a2c 8f4a3a c07450 e09e72 f6c99c ffecd0'),
  yellow: hex('2b1a08 5a3a0c 98660f d3981c f3c53e ffe486 fff8d6'),
  orange: hex('3b1220 6f1f22 ab3a22 e0622a fa9342 ffc477 ffedc0'),
  red: hex('2a070e 5a0f1b 971a26 e03338 ff6a56 ffa98e fff0e4'),
  pink: hex('560f42 8c1c5c bf3478 e25795 fb84b2 ffb6d0 ffe3ec'),
  purple: hex('1b1038 35206a 5a3aa4 8560d6 b18cf2 d8bffd f6ecff'),
  indigo: hex('090d24 121b45 1e2f6e 2f4c9c 4f75c4 8aace4 dbeafc'),
  blue: hex('0a1240 14237a 1f42bb 3070ec 5ea2fb a2cefd e6f4ff'),
  teal: hex('08222f 0d4150 146a6c 249a88 5acba5 a2e8c0 e4fbe4'),
  moss: hex('0e1d1c 183226 284d30 40703a 659745 98bf58 d3e58f'),
  leaf: hex('0b2a22 125034 1f7a3c 45a546 86cc52 c6e873 f3fbb8'),
  // asked for by name only, never found from a colour: see `seat` in pixelate
  road: hex('1d1830 332b4b 4b4262 675c76 8b7b88 b59f9b dfcbb4'),
  cedar: hex('0b1626 10263a 163c42 22584a 3a7850 6a9c58 b3c878'),
  spring: hex('152033 1f3a3c 2f5c3c 4d8540 7fae46 b7d058 ecee94'),
  sakura: hex('3f1c4e 6f2f68 ab4f86 df7fa6 f8a9c2 ffcdd9 fff1ee'),
  sea: hex('071430 0c2a55 124a80 1a76a8 2aa6c4 66d2d6 d2f7ee'),
  sky: hex('142350 1d3f86 2a66b8 4390d6 73b9e8 a8daf2 dcf3f8'),
  dusk: hex('2a1d4e 4c2a68 85407a c25a74 ee8463 fdb768 ffe9a6'),
  snow: hex('232a52 5868a4 b2c0e6 d3dcee eef2f7 fbfdff ffffff'),
  glow: hex('4a2450 7a3560 b65068 e27a68 f7a878 fdd09c fff2d2'),
};
const KEYS = Object.keys(RAMPS), BY_NAME = new Set(['road', 'cedar', 'spring', 'sakura', 'sea', 'sky', 'dusk', 'snow', 'glow']);
export const ID = Object.fromEntries(KEYS.map((k, i) => [k, `${i}.0`])); // ready for GLSL: tone(${ID.sea}, 3.0)
if (KEYS.length > 32) throw Error('The ramp picture holds 32 ramps');

const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
function lab(r, g, b) { // OKLab with colour weighted 1.5 times, so hue decides before brightness
  r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, (1.978 * l - 2.4286 * m + 0.4506 * s) * 1.5, (0.026 * l + 0.7828 * m - 0.8088 * s) * 1.5];
}
function nearest(P, keys, c) { // which ramp a colour belongs to, and where on it (0..6)
  let best = [9, 0, 0]; const own = Math.hypot(c[1], c[2]);
  for (const j of keys) {
    const mid = P[j][3], loud = 0.6 * Math.max(0, Math.hypot(mid[1], mid[2]) - own * 1.25 - 0.02) ** 2; // a dull colour must not land on a loud ramp
    for (let i = 0; i < 6; i++) {
      const a = P[j][i], d = P[j][i + 1].map((v, k) => v - a[k]), t = Math.min(1, Math.max(0, d.reduce((s, v, k) => s + v * (c[k] - a[k]), 0) / d.reduce((s, v) => s + v * v, 0)));
      const e = d.reduce((s, v, k) => s + (a[k] + v * t - c[k]) ** 2, loud); if (e < best[0]) best = [e, j, i + t];
    }
  }
  return best;
}
function tables() { // every colour (32 x 32 x 32) looked up once at the start, so the shader only reads
  const P = KEYS.map(k => RAMPS[k].map(c => lab(...c))), all = KEYS.map((_, j) => j), some = all.filter(j => !BY_NAME.has(KEYS[j])), lut = new Uint8Array(1024 * 32 * 4), ramp = new Uint8Array(8 * 32 * 4);
  for (let b = 0; b < 32; b++) for (let g = 0; g < 32; g++) for (let r = 0; r < 32; r++) { const c = lab(r / 31 * 255, g / 31 * 255, b / 31 * 255), x = nearest(P, some, c); lut.set([x[1], x[2] * 40, 0, 255], (g * 1024 + r + b * 32) * 4); }
  KEYS.forEach((k, j) => { for (let i = 0; i < 8; i++) ramp.set([...RAMPS[k][Math.min(i, 6)], 255], (j * 8 + i) * 4); });
  const picture = (d, w, h) => { const t = new THREE.DataTexture(d, w, h); t.needsUpdate = true; return t; };
  return { uLut: { value: picture(lut, 1024, 32) }, uRamp: { value: picture(ramp, 8, 32) } };
}

// 2. SHARED BY ALL SHADERS. uSunPower is colour x intensity of the sun, so brightness 1 means "fully lit" at any hour.
const DARK = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat); DARK.needsUpdate = true; // no floodlights
export const U = { uTime: { value: 0 }, uFar: { value: 1e9 } /* m: from about here on the fog hides everything. Only the city uses it */, uGust: { value: new THREE.Vector2(0, 0) }, uSunPower: { value: new THREE.Vector3(1, 1, 1) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uLight: { value: new THREE.Vector3(0, 1, 0) }, uCar: { value: new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) }, uCarMap: { value: null }, uCast: { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, uRival: { value: new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) }, uNeon: { value: new THREE.Color(0) }, uRivalNeon: { value: new THREE.Vector4(0, 0, 0, 0) }, uNight: { value: 0 }, uWet: { value: 0 }, uSnow: { value: 0 }, uFlood: { value: DARK }, uFloodBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uFloodTop: { value: 1e9 }, /* above this height their light ends: a city has towers */ uBeam: { value: new THREE.Vector3(0, -1e5, 0) }, uBeamDir: { value: new THREE.Vector3(0, 0, 1) }, uRoom: { value: 0 }, uLamp: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 1)) }, uClouds: { value: null }, uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uHaze: { value: 0.0007 }, uFog: { value: 0 } /* fog of a night, 0 or 1, see view.fog */, uEve: { value: 0 } /* 1: the evening sky of Coralin, with the two pictures behind it. Only the coast uses it */, uEveSky: { value: null }, uSoft: { value: null }, uBank: { value: 0 } /* a pale bank of fog along the horizon, 0 to 1. Only the coast uses it */, uMist: { value: new THREE.Vector2(640, 960) }, ...tables() };
const BAYER = 'float bay(){ ivec2 p = ivec2(gl_FragCoord.xy) & 3; int a = p.x ^ p.y; return (float(((a & 1) << 3) | ((p.y & 1) << 2) | (a & 2) | ((p.y & 2) >> 1)) + 0.5) / 16.0; }'; // even 4 x 4 pattern, 0..1
export const WIND = `uniform float uSnow; uniform vec2 uGust; const vec2 WAY = vec2(0.832, 0.555); // a wave of wind: x is how far it has come, y how strong it is. The same rule stands in wind.js
float gust(vec2 p){ if (uGust.y == 0.0) return 0.0; float a = dot(p, vec2(-WAY.y, WAY.x)), d = uGust.x - dot(p, WAY) + sin(a * 0.09) * 5.0 + sin(a * 0.23) * 2.0; return uGust.y * smoothstep(0.0, 9.0, d) * (1.0 - smoothstep(14.0, 46.0, d)); }`;
export const HEAD = `${WIND}
uniform sampler2D uLut, uRamp, uFlood; uniform vec4 uFloodBox; /* a map of the floodlights seen from above, and where it lies: x, z, 1 / width, 1 / depth */ uniform float uTime, uHaze, uFog, uEve, uBank, uFar, uNight, uWet, uFloodTop; uniform vec3 uBeam, uBeamDir; uniform vec2 uMist; uniform vec3 uSunPower, uSunDir; uniform float uRoom; uniform vec4 uLamp[6];
${BAYER}
// + 0.5: a number that comes from a corner of a shape can arrive as 11.9999, and the ramp beside it is a wrong colour
vec3 tone(float id, float t){ return pow(texelFetch(uRamp, ivec2(clamp(int(floor(t)), 0, 6), int(id + 0.5)), 0).rgb, vec3(2.2)); }
vec3 soft(float id, float t){ t = clamp(floor(t * 2.0) / 2.0, 0.0, 6.0); vec3 a = texelFetch(uRamp, ivec2(int(t), int(id + 0.5)), 0).rgb, b = texelFetch(uRamp, ivec2(min(int(t) + 1, 6), int(id + 0.5)), 0).rgb; return pow(mix(a, b, fract(t)), vec3(2.2)); } // half tones too: for wide calm areas such as the sky
vec2 seat(vec3 c){ ivec3 i = ivec3(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) * 31.0 + 0.5); vec4 e = texelFetch(uLut, ivec2(i.r + i.b * 32, i.g), 0) * 255.0; return vec2(floor(e.x + 0.5), e.y / 40.0); } // ramp, place on it
float steps(float f, float n){ return clamp(floor(f * n + bay()) / n, 0.0, 1.0); }
float hash(vec2 p){ p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
// Night and rain. Night is less colour and more blue, not only less light. The headlights (from uBeam) and things that shine by themselves (shines) bring the true colour back
float shines = 0.0;
float floodHigh(vec3 p){ float g = texture2D(uFlood, (p.xz - uFloodBox.xy) * uFloodBox.zw).g * 255.0; return g > 0.0 ? abs(p.y - g) : p.y; } // above the ground that the lamp stands on, where the map knows it
vec3 night(vec3 c, vec3 p){ float f = uFloodBox.z > 0.0 && uRoom < 0.5 ? texture2D(uFlood, (p.xz - uFloodBox.xy) * uFloodBox.zw).r * (1.0 - smoothstep(uFloodTop, uFloodTop * 3.0, floodHigh(p))) : 0.0; f = floor(f * 24.0 + bay()) / 24.0; if (uNight < 0.01) return c * (1.0 + f * vec3(0.12, 0.09, 0.03)); vec3 v = p - uBeam; float L = max(length(v), 0.01), side = dot(v / L, uBeamDir), b = smoothstep(0.84, 0.97, side) * smoothstep(64.0, 12.0, L) * step(0.5, L); b = floor(b * 6.0 + bay()) / 6.0;
  float l = dot(c, vec3(0.3, 0.6, 0.1)); vec3 dark = mix(l * vec3(0.4, 0.66, 1.65), c, 0.27) * 0.52; vec3 lit = mix(mix(c, dark, uNight), c * vec3(1.3, 1.12, 0.84), min(1.0, max(b * 0.92, shines))); return mix(lit, c * vec3(1.12, 1.03, 0.92), f * 0.92 * (1.0 - shines)); } // floodlights give everything its own colour back: road, cars, trees
// Lamps of a room light what is near them. Only in the garage (uRoom): place and reach of each one
float lamplight(vec3 p, vec3 n){ if (uRoom < 0.5) return 0.0; float s = 0.0; for (int i = 0; i < 6; i++) { vec3 v = uLamp[i].xyz - p; float d = length(v), f = max(0.0, 1.0 - d / uLamp[i].w); s += f * f * (0.3 + 0.7 * max(dot(n, v / max(d, 0.01)), 0.0)); } return floor(min(s, 1.0) * 7.0 + (length(p.xz) < 2.95 ? 0.5 : bay())) / 7.0; } // no dots on the car
vec3 skyAt(vec3 d){ float y = max(d.y, 0.0), near = dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)) * 0.5 + 0.5, s = max(dot(d, uSunDir), 0.0), b = (bay() - 0.5) * 0.5; // gold beside the sun, rose and violet away from it, blue above
  float t = mix(3.3, 5.0, near * near) - 4.4 * pow(y, 0.62) + pow(s, 10.0) * 1.3 + b; vec3 c; if (uWet > 0.5) c = soft(${ID.stone}, 2.9 + uSnow * 1.3 + near * 0.5 - 1.7 * pow(y, 0.5) + b) * mix(vec3(0.6, 0.62, 0.92), vec3(0.8, 0.84, 1.08), uSnow); else if (uNight > 0.5) c = soft(${ID.indigo}, 1.9 + near * near * 0.9 - 2.1 * pow(y, 0.6) + pow(s, 14.0) * 1.2 + b) * vec3(0.9, 0.86, 1.0); else if (uEve > 0.5) { float n = mix(near, 0.5, smoothstep(0.26, 0.78, y)); c = soft(n + b * 0.4 > 0.42 ? ${ID.dusk} : ${ID.glow}, max(5.6 - 6.2 * pow(y, 0.55) - (1.0 - n) * 1.5, 0.8) + pow(s, 14.0) * 1.6 + 0.25 + b * 0.9); c = mix(c, soft(${ID.indigo}, 3.5 - 1.25 * y + b) * vec3(1.08, 0.94, 1.0), steps(smoothstep(0.26, 0.78, y), 8.0)); } else { c = soft(${ID.dusk}, t); c = mix(c, soft(${ID.indigo}, 3.2 - 1.6 * y + b), steps(smoothstep(0.22, 0.75, y), 8.0)); } if (uBank > 0.0) c = mix(c, uWet > 0.5 ? soft(${ID.stone}, 3.5 + uSnow) * mix(vec3(0.62, 0.66, 0.9), vec3(0.84, 0.88, 1.08), uSnow) : uNight > 0.5 ? soft(${ID.indigo}, 3.1 + near) * vec3(0.84, 0.88, 1.0) : mix(soft(${ID.sakura}, 3.5), soft(${ID.dusk}, 5.1), near * near) * vec3(1.0, 0.94, 0.95), steps(uBank * (1.0 - 0.45 * uEve * (1.0 - max(uNight, uWet))) * smoothstep(0.13, 0.015, y), 10.0)); if (uFog > 0.0) c = mix(c, soft(${ID.stone}, 3.1 + near * 0.5 - 1.5 * y + b) * vec3(0.5, 0.62, 0.86), steps(uFog * smoothstep(1.3, 0.1, y), 10.0)); return c; }
// Neon tubes under the driven car (uCar, from the world to the car) light what is around it, never the car itself (neon: false in pixelate). uNeon: their colour, black is off. uRival, uRivalNeon: the same for a second car, w is how strong
uniform mat4 uCar, uRival; uniform vec3 uNeon; uniform vec4 uRivalNeon;
vec3 tubes(vec3 c, vec3 p, mat4 car, vec3 colour, float strong){ if (car[3][3] < 0.5 || dot(colour, colour) * strong < 0.001) return c; vec3 o = (car * vec4(p, 1.0)).xyz; float y = abs(o.y); if (y > 0.6 || dot(o, o) > 14.0) return c; vec2 q = max(abs(o.xz) - vec2(0.55, 1.6), 0.0);
  float f = max(0.0, 1.0 - length(q) / 1.35) * (1.0 - smoothstep(0.08, 0.6, y)); f = floor(f * f * 8.0 + bay()) / 8.0; return mix(c, colour * (0.5 + 0.9 * dot(c, vec3(0.3, 0.6, 0.1))), f * strong * (0.72 + 0.2 * max(max(uNight, uSnow), uRoom))); }
vec3 neon(vec3 c, vec3 p){ return tubes(tubes(c, p, uRival, uRivalNeon.rgb, uRivalNeon.w), p, uCar, uNeon, 1.0); }
vec3 haze(vec3 c, vec3 p){ c = neon(night(c, p), p); vec3 v = p - cameraPosition; float L = length(v), fog = uFog * (1.0 - uRoom), from = 130.0 - 90.0 * uWet - 115.0 * fog; if (L < from) return c; float low = 1.0 - smoothstep(uMist.x, uMist.y, p.y + (noise(p.xz * 0.006 + uTime * 0.01) - 0.5) * 110.0), f = 1.0 - exp(-(L - from) * (uHaze * (1.0 + 2.6 * low) + 0.007 * fog) - pow(L / uFar, 4.0)); return mix(c, skyAt(normalize(vec3(v.x, 0.03 * L, v.z))), min(steps(f, 12.0), uFar < 1e8 ? 1.0 : 0.96)); } // clear beside you, soft far away, in banks down in the valley
`;

// Winter (uSnow 1). Snow lies on everything that looks up. The seat of a material may set st; this comes after it, so without snow nothing changes
export const LIES = `float up = nw.y + (noise(vW.xz * 2.3 + vW.y * 1.7) - 0.5) * 0.36; if (up > 0.6 && glow + more < 0.2) st = vec2(${ID.snow}, 3.3);`;
// What winter makes of a plant. True: nothing is there. leaf: as in plants.js, uv: place on the picture of leaves, at: place in the plant, n: direction of the surface
export const WINTER = `bool winter(inout vec2 st, vec4 leaf, vec2 uv, vec3 at, vec3 n){ int id = int(leaf.x + 0.5); if (leaf.w < 0.1) { if (n.y > 0.55) st = vec2(${ID.snow}, 3.2); return false; }
  if (id == int(${ID.cedar})) { if (uv.y + (noise(at.xz * 1.9 + at.y * 1.3) - 0.5) * 0.7 > 0.5) st = vec2(${ID.snow}, 3.1 + (st.y - 2.75) * 0.35); return false; } // each bough carries its own snow
  if (id == int(${ID.pink}) || id == int(${ID.moss})) { st.x = ${ID.moss}; st.y -= 0.5; if (n.y + (noise(at.xz * 3.1 + at.y) - 0.5) * 0.8 > 0.3) st = vec2(${ID.snow}, 3.3); return false; } // evergreen bushes
  if (leaf.w < 0.5) return true; vec2 q = vec2(fract(uv.x * 4.0), uv.y) - vec2(0.5, 0.08); float r = length(q), f = fract(atan(q.x, q.y) * 2.6 + sin(r * 9.0 + leaf.y * 20.0) * 0.22 + leaf.y * 7.0); // the others are bare: a fan of twigs with frost on them
  if (f > 0.5 - r * 0.22) return true; st = f > 0.17 ? vec2(${ID.snow}, 3.2 + (st.y - leaf.y) * 0.25) : vec2(${ID.bark}, 3.0); return false; }`;

// Shadows with one clean edge: 16 points of the shadow picture smoothed together, then light or dark, nothing between
const SHADE = `float clean(sampler2D m, vec2 size, float bias, vec4 c){ c.xyz /= c.w; c.z += bias; if (min(c.x, c.y) < 0.0 || max(max(c.x, c.y), c.z) > 1.0) return 1.0; vec2 p = c.xy * size - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), end = ivec2(size) - 1;
  #define LIT(x, y) step(c.z, texelFetch(m, clamp(i + ivec2(x, y), ivec2(0), end), 0).r)
  float q = LIT(-1, -1) + LIT(2, -1) + LIT(-1, 2) + LIT(2, 2) + LIT(0, 1); if (q < 0.5 || q > 4.5) return step(2.5, q); // far from an edge: done
  vec4 a = vec4((1.0 - f.x) * (1.0 - f.x) * (1.0 - f.x), 4.0 - 6.0 * f.x * f.x + 3.0 * f.x * f.x * f.x, 0.0, f.x * f.x * f.x) / 6.0, b = vec4((1.0 - f.y) * (1.0 - f.y) * (1.0 - f.y), 4.0 - 6.0 * f.y * f.y + 3.0 * f.y * f.y * f.y, 0.0, f.y * f.y * f.y) / 6.0; a.z = 1.0 - a.x - a.y - a.w; b.z = 1.0 - b.x - b.y - b.w; float s = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) s += a[x] * b[y] * LIT(x - 1, y - 1); return step(0.5, s); }
// The driven car is the one thing that moves and casts a shadow, so it has a small shadow picture of its own (uCarMap, see render), new for every picture. The left half is the driven car, the right half a second one. uCast: from the world into each half. uCar, uRival: from the world to the car, all zero without one
uniform sampler2D uCarMap; uniform mat4 uCast[2];
float beneath(mat4 car, mat4 sunward, float at, vec3 p){ if (car[3][3] < 0.5) return 1.0; vec3 c = (sunward * vec4(p, 1.0)).xyz; if (min(min(c.x, c.y), c.z) < 0.0 || max(max(c.x, c.y), c.z) > 1.0) return 1.0; vec3 o = (car * vec4(p, 1.0)).xyz; if (all(lessThan(abs(o - vec3(0.0, 0.8, 0.0)), vec3(0.95, 0.66, 2.35)))) return 1.0; /* not on itself */ return clean(uCarMap, vec2(512.0, 256.0), -0.006, vec4((c.x + at) * 0.5, c.yz, 1.0)); }
float under(vec3 p){ if (uRoom > 0.5) return 1.0; /* in the garage the car is in the shadow picture */ return min(beneath(uCar, uCast[0], 0.0, p), beneath(uRival, uCast[1], 1.0, p)); }`;
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \].*?vDirectionalShadowCoord\[ i \] \)/, 'min(under(vW), clean(directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, vDirectionalShadowCoord[ i ]))');
if (!LIGHTS.includes('clean(')) throw Error('Three.js changed how it reads shadows');

// 3. SURFACES. Give any MeshStandardMaterial this look. lift: brighter or darker, range: contrast, sat: colour strength.
// color: GLSL that may change diffuseColor.rgb, with vW as the place in the world. seat: GLSL that sets st, the ramp and the place on it (0..6), without looking for a colour.
// `more` there makes it lighter, `day` says how much sun arrives. vary: attributes and varyings. bend: GLSL that moves `transformed` and fills them. calm: both sides of a leaf keep the same light. ink: 'full' outlines, 'soft' only around the shape (leaves), 'none' (grass). neon: false for a car, the light under it does not reach it, and at night it keeps more of its own colour.
export function pixelate(m, { color = '', head = '', vary = '', bend = '', seat = '', snow = '', ink = 'full', calm = false, neon = true, lift = 0, range = 5.6, sat = 1.35, uniforms = {} } = {}) {
  const f = n => Number(n).toFixed(3); m.roughness = Math.max(m.roughness, 0.4); m.metalness = 0;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uTime;\n' + WIND + '\n' + vary).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + bend).replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp;\n#endif\nvW = (modelMatrix * wp).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${neon ? HEAD : HEAD.replace('neon(night(c, p), p)', 'night(c, p)').replace('c, 0.27) * 0.52', 'c, uNight > 0.9 ? 0.72 : 0.27) * (uNight > 0.9 ? 0.6 : 0.52)')}\n${vary.replace(/attribute [^;]*;/g, '')}\n${head}`).replace('#include <map_fragment>', `#include <map_fragment>\n${color}`)
      .replace('#include <normal_fragment_begin>', calm ? 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;' : '#include <normal_fragment_begin>')
      .replace('#include <lights_fragment_begin>', LIGHTS).replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SHADE)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.diffuseColor = vec3(1.0); material.diffuseContribution = vec3(1.0);') // light is measured without the colour
      .replace('#include <opaque_fragment>', `
        vec3 raw = max(mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, ${f(sat)}), 0.0); vec2 st = seat(raw); float more = 0.0, wet = 0.0; vec3 nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float full = max(dot(uSunPower, vec3(0.3333)), 0.01), day = dot(reflectedLight.directDiffuse, vec3(0.3333)) * 3.14159 / full, shine = dot(reflectedLight.directSpecular, vec3(0.3333)) / full, glow = dot(totalEmissiveRadiance, vec3(0.4)); day = mix(day, 0.1, uWet); float lamp = lamplight(vW, nw); more += lamp * (0.42 + 0.2 * uNight); ${seat}
        ${snow && `if (uSnow > 0.5 && uRoom < 0.5) { ${snow}\n }`}
        float t = min(day, 1.35) * 0.46 + 0.27 + nw.y * 0.07 + smoothstep(0.12, 0.5, shine) * 0.3 + glow + more + ${f(lift)};
        float at = clamp(st.y + 0.5 + (t - 0.5) * ${f(range)}, 0.0, 6.0); vec3 c = int(st.x + 0.5) == int(${ID.snow}) ? soft(st.x, at) : tone(st.x, at); // snow has half tones too, or its tracks would not show in the shade
        c *= at >= 3.0 ? vec3(1.08, 0.86, 0.76) : vec3(0.74, 0.62, 0.92); // sunset: light tones warm, dark tones violet
        c *= mix(vec3(1.0), vec3(1.12, 1.0, 0.84), min(1.0, lamp * 1.3)); shines = clamp(glow * 7.0 + lamp * 2.2, 0.0, 1.0); if (uRoom > 0.5 && vW.z > -4.0) shines = max(shines, length(vW.xz) < 2.95 ? 0.95 : 0.6); /* in the garage the paint keeps its colour at night */ if (glow > 0.3) c *= mix(vec3(1.0), totalEmissiveRadiance / max(max(totalEmissiveRadiance.r, totalEmissiveRadiance.g), max(totalEmissiveRadiance.b, 0.01)), 0.65 * uNight); /* at night a light has its own colour: brake lights are red, not cream */ outgoingLight = haze(c, vW);
        #include <opaque_fragment>
        gl_FragColor.a = ${ink === 'none' ? '1.0;' : ink === 'soft' ? '0.5;' : ''} ${ink === 'full' ? '' : '//'} 1.0 + (wet * max(uWet, uRoom) > 0.5 ? 1024.0 : 0.0) + floor((normal.x * 0.5 + 0.5) * 31.0 + 0.5) * 32.0 + floor((normal.y * 0.5 + 0.5) * 31.0 + 0.5); // the direction of the surface, for the outlines`);
  };
  m.customProgramCacheKey = () => 'pixel' + [color, head, vary, bend, seat, snow, ink, calm, neon, lift, range, sat].join('|'); return m;
}

// 4. THE PICTURE. pixel: width of one art pixel on the screen (2 = pixel art, 1 = finer, needs a stronger graphics chip).
export function createPixelView(canvas, { pixel = 2, fov = 58, outlineFar = 90, shadowStep = 12 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
  let BOX = 80, MAP = 2048; const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.4, 16000), sun = new THREE.DirectionalLight(0xffffff, 3); camera.rotation.order = 'YXZ';
  sun.castShadow = true; sun.shadow.mapSize.set(MAP, MAP); renderer.shadowMap.autoUpdate = false; sun.shadow.normalBias = 0.05; Object.assign(sun.shadow.camera, { left: -BOX, right: BOX, top: BOX, bottom: -BOX, near: 1, far: 420 }); scene.add(sun, sun.target);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position * 100.0, 1.0)).xyww; }',
    fragmentShader: `${HEAD} varying vec3 vD; uniform sampler2D uClouds, uEveSky, uSoft;
      // The evening of Coralin: a real sky, of which only light and dark is read, painted with two ramps, and small clouds that drift over it
      vec3 evening(vec3 d){ vec3 e = normalize(vec3(d.x, max(d.y, 0.004), d.z)); vec2 sun = normalize(uSunDir.xz); float b = bay() - 0.5, s = max(dot(d, uSunDir), 0.0); if (s > 0.9992) return vec3(1.0, 0.98, 0.86); if (s > 0.9984) return vec3(1.0, 0.82, 0.45); float n = dot(normalize(d.xz + 1e-5), sun) * 0.5 + 0.5, hi = smoothstep(0.26, 0.78, e.y); vec2 at = vec2((atan(e.x, -e.z) - atan(uSunDir.x, -uSunDir.z)) / 6.2831853 + 0.6001, 1.0 - clamp(acos(e.y) / 3.14159265 * 1.882353, 0.001, 0.955));
        float L = dot(textureLod(uEveSky, at, 0.0).rgb, vec3(0.333)), m = dot(textureLod(uEveSky, at, 5.0).rgb, vec3(0.333)), puff = clamp((L / max(m, 0.02) - 1.0) * 7.0, -1.6, 1.6), t = max(5.6 - 6.2 * pow(e.y, 0.55) - (1.0 - mix(n, 0.5, hi)) * 1.5, 0.8) + pow(s, 14.0) * 1.6 + puff; n = mix(n, 0.5, hi); vec3 c = soft(n + b * 0.2 > 0.42 ? ${ID.dusk} : ${ID.glow}, t + 0.25 + b * 0.45); c = mix(c, soft(${ID.indigo}, 3.5 - 1.25 * e.y + puff * 0.6 + b * 0.45) * vec3(1.08, 0.94, 1.0), floor(hi * 8.0 + bay()) / 8.0);
        vec2 q = e.xz / (e.y + 0.2) * 0.17, w = uTime * vec2(0.0021, 0.0009); float k = textureLod(uSoft, q * 0.5 + w, 0.0).r * 0.55 + textureLod(uSoft, q * 1.7 + w * 1.6, 0.0).r * 0.3 + textureLod(uSoft, q * 4.1 + w * 2.0, 0.0).r * 0.15, lit = clamp(0.5 + (0.5 - textureLod(uSoft, (q + sun * 0.0192) * 1.7 + w * 1.6, 0.0).r) * 1.6 + (0.62 - k) * 2.0, 0.0, 1.0); if (smoothstep(0.57, 0.61, k) * smoothstep(0.05, 0.16, e.y) > bay()) c = soft(${ID.dusk}, 1.6 + lit * 2.6 + 1.2 * pow(s, 4.0) - 1.1 * e.y + b * 0.5);
        return mix(c, skyAt(d), steps(smoothstep(0.06, 0.012, d.y), 8.0)); } /* at the horizon it is the colour that the haze over the sea takes */ vec3 cloud(float t){ return uWet > 0.5 ? soft(${ID.stone}, t * 0.42 + 1.0 + uSnow * 1.2) * mix(vec3(0.6, 0.62, 0.92), vec3(0.8, 0.84, 1.08), uSnow) : uNight > 0.5 ? soft(${ID.indigo}, t * 0.5 + 0.2) * vec3(0.95, 0.88, 1.0) : soft(${ID.dusk}, t); } void main(){ vec3 d = normalize(vD); if (uEve > 0.5 && uNight < 0.25 && uWet < 0.5) { gl_FragColor = vec4(evening(d), 0.0); return; } float s = dot(d, uSunDir); vec3 c = skyAt(d); if (uWet > 0.5) s = 0.0; if (uNight > 0.5 && uWet < 0.5 && d.y > 0.03) { vec2 at = vec2(atan(d.x, d.z) * 90.0, d.y * 110.0), q = floor(at); float h = hash(q + 40.0); if (h > 0.955 && length(at - q - 0.5 - (vec2(hash(q + 7.0), hash(q + 19.0)) - 0.5) * 0.6) < 0.07 + (h - 0.955) * 1.6) c = mix(c, vec3(0.8, 0.88, 1.0), 0.45 + 0.4 * sin(uTime * (1.0 + h * 9.0) + h * 900.0)); }
      if (s > 0.99915) c = uNight > 0.5 ? vec3(0.86, 0.92, 1.0) * (noise(d.xy * 260.0) > 0.62 ? 0.78 : 1.0) : vec3(1.0, 0.93, 0.72); else if (s > 0.9985) c = max(c, uNight > 0.5 ? vec3(0.2, 0.28, 0.5) : vec3(1.0, 0.76, 0.42));
      if (d.y > 0.02) { float b = bay() - 0.5, melt = max(smoothstep(0.17, 0.03, d.y), smoothstep(0.982, 0.996, s)), /* open around the sun */ near = pow(max(s, 0.0), 4.0); vec3 under = c; // clouds as in Coralin: a real sky, read as light and dark only, then painted with the evening ramp
        vec2 at = vec2(atan(d.x, -d.z) / 6.283185 + 0.656 + uTime * 0.00015, 1.0 - clamp(acos(d.y) / 3.141593 * 1.882353, 0.001, 0.955)); vec3 a = textureLod(uClouds, at, 0.0).rgb, far = textureLod(uClouds, at, 2.6).rgb; float pale = 1.0 - min(far.r, min(far.g, far.b)) / max(max(far.r, max(far.g, far.b)), 0.01), L = dot(a, vec3(0.3, 0.6, 0.1));
        if (pale < 0.42 + b * 0.12 && L > 0.42) c = cloud(clamp(1.5 + (L - 0.5) * 8.2 + 0.9 * near - 0.9 * d.y, 0.8, 6.0) + b * 0.6);
        else { vec2 q = d.xz / (d.y + 0.2) * 1.5, w = uTime * vec2(0.006, 0.0025), o = normalize(uSunDir.xz) * 0.12; float n = noise(q * 0.9 + w) * 0.42 + noise(q * 2.3 + w * 1.6) * 0.27 + noise(q * 5.3 + w * 2.0) * 0.17 + noise(q * 12.0) * 0.09 + noise(q * 26.0) * 0.05, m = noise((q + o) * 2.3 + w * 1.6), lit = clamp(0.5 + (0.5 - m) * 1.6 + (0.66 - n) * 2.0, 0.0, 1.0); if (smoothstep(0.585, 0.655, n) > bay()) c = cloud(1.7 + lit * 2.4 + 1.2 * near - 1.1 * d.y + b * 0.5); } // small ones that drift over it
        c = mix(c, under, steps(melt, 8.0)); } if (uFog > 0.0) c = mix(c, skyAt(d), 0.92 * uFog); // the moon only shines through a little
       gl_FragColor = vec4(c, 0.0); }` })); sky.frustumCulled = false; sky.renderOrder = 1; /* after everything solid, so nothing is painted that is hidden later */ scene.add(sky);

  const world = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); // half float: alpha carries numbers up to 1024
  const end = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: world.texture }, tDepth: { value: world.depthTexture }, uRes: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2(camera.near, camera.far) }, uFar: { value: outlineFar }, uSunS: { value: new THREE.Vector3() }, uSunV: { value: new THREE.Vector3() }, uRay: { value: new THREE.Vector3(1, 0.6, 0.24) }, uEdge: { value: new THREE.Vector2() }, uFall: { value: new THREE.Vector3(0.1, 0.1, 0.17) }, uWet: U.uWet, uRoom: U.uRoom, uTime: U.uTime }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `
    varying vec2 vUv; uniform sampler2D t, tDepth; uniform vec2 uRes, uNF; uniform float uFar, uWet, uRoom, uTime; uniform vec2 uEdge; uniform vec3 uSunV, uSunS, uRay, uFall; ${BAYER}
    float inv(vec2 o){ float z = texture2D(tDepth, o).r; return (uNF.y - z * (uNF.y - uNF.x)) / (uNF.x * uNF.y); } // 1 / distance: straight over a flat surface, so only real edges bend it
    // beams of the sun: from each point walk over the picture to the sun you see, and count how much of the way is open sky. So a beam only comes out of a real gap
    vec3 rays(vec2 uv, float z){ vec2 to = uSunS.xy - uv; float far = length(to * vec2(uRes.x / uRes.y, 1.0)), a = uSunS.z * (1.0 - smoothstep(0.1, 0.8, far)) * smoothstep(4.0, 32.0, z) * (1.0 - 0.6 * uRoom); if (a < 0.02) return vec3(0.0); float open = 0.0, all = 0.001, b = bay();
      for (int i = 0; i < 14; i++) { float f = (float(i) + b) / 14.0; vec2 q = uv + to * f; if (min(q.x, q.y) < 0.0 || max(q.x, q.y) > 1.0) continue; all += f; open += f * step(inv(q), 1.0 / 9000.0); }
      return uRay * floor(a * smoothstep(0.04, 0.6, open / all) * 0.42 * 16.0 + b) / 16.0; }
    vec3 face(float a){ if (a > 1024.5) a -= 1024.0; /* + 1024: a wet road */ a -= 1.0; vec2 n = vec2(floor(a / 32.0), mod(a, 32.0)) / 31.0 * 2.0 - 1.0; return vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))); }
    // Wet road: walk along the mirrored line of sight until something in the picture stands in its way, and show that. What is outside the picture cannot be seen in it
    vec3 seen(vec2 uv, float w){ return vec3((uv * 2.0 - 1.0) * uEdge, -1.0) / w; }
    vec3 mirror(vec3 col, vec2 uv, vec2 px, float w0, float a){ vec3 P = seen(uv, w0), V = normalize(P), f = face(a), n = normalize(cross(seen(uv + vec2(px.x, 0.0), inv(uv + vec2(px.x, 0.0))) - P, seen(uv + vec2(0.0, px.y), inv(uv + vec2(0.0, px.y))) - P)); if (dot(n, f) < 0.9) n = f;
      float b = mix(bay(), 0.5, uRoom * 0.85), far = -P.z; n = normalize(n + vec3((b - 0.5) * 0.02, 0.0, (fract(b * 7.3) - 0.5) * 0.10) * (1.0 - 0.75 * uRoom)); vec3 R = reflect(V, n), got = uFall; float k = 0.16 + 0.74 * pow(1.0 - max(dot(-V, n), 0.0), 3.0), go = 0.25 * (1.0 + b * 0.3), was = 0.0;
      for (int i = 0; i < 20; i++) { vec3 q = P + R * go; if (q.z > -0.3) break; vec2 h = q.xy / -q.z / uEdge * 0.5 + 0.5; if (min(h.x, h.y) < 0.0 || max(h.x, h.y) > 1.0) break; float z = 1.0 / inv(h), over = -q.z - z; if (z > 3000.0) got = texture2D(t, h).rgb; else if (over > 0.0 && over < (go - was) * 1.5 + 0.4) { got = texture2D(t, h).rgb; break; } was = go; go *= 1.33; }
      if (uRoom > 0.5) return mix(col, got, k * 0.75); return mix(col, got, floor(k * 8.0 + b) / 8.0); }
    void main(){ vec2 px = 1.0 / uRes, uv = (floor(vUv * uRes) + 0.5) / uRes; vec4 s = texture2D(t, uv); vec3 col = s.rgb; float w0 = inv(uv), z = 1.0 / w0; if (max(uWet, uRoom) > 0.5 && s.a > 1024.5) col = mirror(col, uv, px, w0, s.a);
      if (abs(s.a - 1.0) > 0.25) { bool solid = s.a > 1.25; float behind = 0.0, front = 0.0, crease = 0.0; vec3 n = face(s.a); // alpha exactly 1 means "no outlines here" (water)
        for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1)) * px; float wq = inv(uv + o), wo = inv(uv - o), bend = (wq + wo - 2.0 * w0) * z; vec4 q = texture2D(t, uv + o); if (abs(q.a - 1.0) < 0.25) continue;
          if (wq > w0 && (solid ? bend > 0.05 && abs(texture2D(t, uv - o).a - 1.0) > 0.25 : wq * z > 1.12)) /* smoke or water on the other side bends it too, that is no edge */ behind = max(behind, smoothstep(uFar, uFar * 0.35, 1.0 / wq)); // something nearer beside it: dark line, on the thing behind
          else if (solid && q.a > 1.25 && abs(bend) < 0.03) { vec3 m = face(q.a); crease = max(crease, step(dot(n, m), 0.8) * step(0.06, dot(n - m, uSunV))); } // an edge that turns to the sun: light line
          if (i == 2 && solid && bend < -0.05 && wq < w0) front = 1.0; } // upper rim of a shape: light line
        col *= 1.0 - behind * (1.0 - vec3(0.13, 0.12, 0.2)); col *= 1.0 + 0.42 * max(crease, front) * smoothstep(uFar * 0.7, uFar * 0.2, z) * (1.0 - behind); }
      if (z < 9000.0) col += rays(uv, z) * (1.0 - col * 0.6);
      gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), end); quad.frustumCulled = false; const flat = new THREE.Scene(), eye = new THREE.Camera(); flat.add(quad);

  function resize() { // whole screen pixels per art pixel, also on screens with 125 or 150 percent scaling
    const d = devicePixelRatio || 1, cell = Math.max(1, Math.round(pixel * d)) / d, w = Math.ceil(innerWidth / cell) + 2, h = Math.ceil(innerHeight / cell) + 2;
    Object.assign(canvas.style, { position: 'fixed', imageRendering: 'pixelated', width: w * cell + 'px', height: h * cell + 'px', left: -cell + 'px', top: -cell + 'px' });
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); world.setSize(w, h); end.uniforms.uRes.value.set(w, h);
  }
  // The sun. The light comes a little higher than the sun you see, or the forest would put everything in shadow
  const side = new THREE.Vector3(), top = new THREE.Vector3(), light = new THREE.Vector3(), last = new THREE.Vector3(1e9, 0, 0);
  function setSun(turn, high, lightHigh) { const at = (v, e) => v.set(Math.sin(turn) * Math.cos(e), Math.sin(e), -Math.cos(turn) * Math.cos(e)); at(U.uSunDir.value, high); at(light, lightHigh); U.uLight.value.copy(light); sun.color.setRGB(1, 0.8, 0.6); sun.intensity = 3; U.uSunPower.value.set(1, 0.8, 0.6).multiplyScalar(3); side.set(0, 1, 0).cross(light).normalize(); top.copy(light).cross(side); }
  function focus(p) { // nothing that casts a shadow moves, so the shadow picture is only made again after shadowStep metres. Whole texels, so edges do not crawl
    if (last.distanceTo(p) < shadowStep) return; last.copy(p); const cell = BOX * 2 / MAP, a = Math.round(p.dot(side) / cell) * cell, b = Math.round(p.dot(top) / cell) * cell; sun.target.position.set(0, 0, 0).addScaledVector(side, a).addScaledVector(top, b).addScaledVector(light, p.dot(light)); sun.position.copy(sun.target.position).addScaledVector(light, 260); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
  // The shadow picture of the cars: each one seen from the sun, 5.6 m wide. shape: a whole car in one piece, from melt() in ghost.js. Both cars are of the same kind
  const cast = new THREE.WebGLRenderTarget(512, 256, { depthTexture: new THREE.DepthTexture(512, 256, THREE.UnsignedIntType) }), dark = new THREE.Scene(), none = new THREE.BufferGeometry(), WIDE = 5.6, V = new THREE.Matrix4(), C = new THREE.Vector3(); U.uCarMap.value = cast.depthTexture;
  const cars = [U.uCar, U.uRival].map(() => { const o = new THREE.Mesh(none, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec4 hub; void main(){ gl_Position = modelMatrix * vec4(position + hub.xyz, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }' })); o.frustumCulled = o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; dark.add(o); return o; }); dark.matrixWorldAutoUpdate = false;
  function shadows() { let some = false; [U.uCar, U.uRival].forEach(({ value }, i) => { const o = cars[i], on = o.visible = value.elements[15] > 0.5 && o.geometry !== none; if (!on) return; some = true; o.matrixWorld.copy(value).invert(); C.setFromMatrixPosition(o.matrixWorld); const row = (v, k, m) => [v.x * k, v.y * k, v.z * k, m - v.dot(C) * k];
      U.uCast.value[i].set(...row(side, 1 / WIDE, 0.5), ...row(top, 1 / WIDE, 0.5), ...row(light, -1 / 14, 5 / 14), 0, 0, 0, 1); o.matrixWorld.premultiply(U.uCast.value[i]).premultiply(V.set(1, 0, 0, i - 1, 0, 2, 0, -1, 0, 0, 2, -1, 0, 0, 0, 1)); }); if (some) { renderer.setRenderTarget(cast); renderer.render(dark, eye); } }
  function render(time, room) { // room: { scene, sun } to draw in place of the mountain
    const here = room?.scene ?? scene, sun_ = room?.sun ?? sun;
    U.uTime.value = time; camera.updateMatrixWorld(); end.uniforms.uEdge.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]); end.uniforms.uSunV.value.copy(U.uSunDir.value).transformDirection(camera.matrixWorldInverse); const S = end.uniforms.uSunS.value, front = -end.uniforms.uSunV.value.z; S.copy(U.uSunDir.value).multiplyScalar(9000).add(camera.position).project(camera); S.set(S.x / 2 + 0.5, S.y / 2 + 0.5, front < 0.1 ? 0 : 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(S.x), Math.abs(S.y)), 1, 1.5)); // where the sun stands in the picture; its beams fade when it leaves it
    if (!room) shadows();
    renderer.setRenderTarget(world); renderer.render(here, camera); const m = sun_.shadow.map; if (m) { U.uShadow.value = m.depthTexture ?? m.texture; U.uShadowM.value.copy(sun_.shadow.matrix); } renderer.setRenderTarget(null); renderer.render(flat, eye);
  }
  // Call behind the loading screen, with everything in the scene: a graphics card finishes a shader at its first use, and later that is a visible stop
  async function warm(room) {
    if (room) { room.enter(); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(world); await renderer.compileAsync(room.scene, camera); render(0, room); renderer.getContext().finish(); room.leave(); }
    const seen = []; scene.traverse(o => { seen.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); renderer.shadowMap.needsUpdate = true; /* also what stands behind the camera, and its shadow: a shader is only finished at its first use */ renderer.setRenderTarget(world); await renderer.compileAsync(scene, camera); render(0); renderer.getContext().finish(); seen.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; }); renderer.shadowMap.needsUpdate = true; /* again, without what is hidden */ scene.matrixWorldAutoUpdate = false; // nothing in the map moves; whatever moves later calls updateMatrixWorld itself
  }
  let course = -0.35; // where the evening sun stands: 0 is north, a quarter turn is east. A map may choose its own, before setSky
  // The three evenings: 'sunset', 'night' with the moon where the sun was, and 'rain'. Only numbers change, so it can be switched at any time
  function setSky(name, winter = false) { const night = name === 'night', rain = name === 'rain'; U.uSnow.value = +winter; last.set(1e9, 0, 0); /* bare trees have other shadows */ U.uNight.value = night ? 1 : rain ? (winter ? 0.25 : 0.55) : 0; U.uWet.value = rain ? 1 : 0; U.uHaze.value = rain ? (winter ? 0.006 : 0.0035) : 0.0007; /* in winter the rain is thick snowfall */ end.uniforms.uRay.value.set(...night ? [0.1, 0.16, 0.34] : rain ? [0, 0, 0] : [1, 0.6, 0.24]); setSun(night ? -0.35 : course, night ? 0.3 : U.uEve.value && !rain ? 0.1075 : 0.16, 0.5); }
  resize(); setSun(-0.35, 0.16, 0.5); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 400)); /* an iPhone tells the new size late */ return { get pixel() { return pixel; }, set pixel(v) { pixel = v; resize(); }, set course(v) { course = v; }, set fog(on) { U.uFog.value = +on; }, get fog() { return U.uFog.value > 0; }, shadows(box, map) { BOX = box; MAP = map; sun.shadow.mapSize.set(map, map); Object.assign(sun.shadow.camera, { left: -box, right: box, top: box, bottom: -box }); sun.shadow.camera.updateProjectionMatrix(); last.set(1e9, 0, 0); }, /* how far to each side, before the first picture */ renderer, scene, camera, sun, sky, render, resize, setSky, focus, warm, shape(g) { for (const o of cars) o.geometry = g; } };
}
