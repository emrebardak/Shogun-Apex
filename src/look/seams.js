// The gaps between the panels of a car: thin lines in a darker tone of its own paint. The models are one smooth skin, so the lines are written here, in metres, as on a drawing of the car.
import * as THREE from '../../lib/three.module.min.js';
// side: [along the car, height], seen from both sides. left, right: the same, only on that side. top: [from the middle, along the car] and rear: [from the middle, height], both mirrored. Each one is a chain of points
export const SEAMS = {
  ae86: { side: [[[0.65, 0.855], [0.7, 0.72], [0.7, 0.34], [0.66, 0.265], [-0.5, 0.265], [-0.57, 0.34], [-0.585, 0.86], [-0.545, 1.25]], [[-0.38, 0.775], [-0.5, 0.775]]], // door up to the roof, its handle. The bumpers are pieces of their own in this model
    left: [[[-1.42, 0.735], [-1.42, 0.85], [-1.56, 0.85], [-1.56, 0.735], [-1.42, 0.735]]], // fuel cap
    top: [[[0.69, 0.7], [0.68, 1.62], [0.4, 1.65], [0.4, 1.92], [0, 1.94]], [[0, -1], [0.56, -1], [0.665, -1.85]]], // bonnet around the pop-up lights, hatch
    rear: [[[0.69, 0.95], [0.7, 0.81]]] },
  r34: { side: [[[0.6, 0.875], [0.645, 0.7], [0.645, 0.32], [0.6, 0.25], [-0.42, 0.25], [-0.49, 0.32], [-0.565, 0.7], [-0.545, 0.915]], [[-0.37, 0.775], [-0.5, 0.78]], [[1.89, 0.56], [1.66, 0.5]], [[-2.25, 0.605], [-1.98, 0.605], [-1.67, 0.5]]], // door, its handle, front bumper, rear bumper
    right: [[[-1.4, 0.75], [-1.4, 0.87], [-1.55, 0.87], [-1.55, 0.75], [-1.4, 0.75]]],
    top: [[[0.7, 0.97], [0.66, 1.84]], [[0, 2.12], [0.4, 2.1]], [[0, -1.72], [0.62, -1.7], [0.67, -1.76], [0.67, -2.2]]], // bonnet, its front edge, boot
    rear: [[[0, 0.605], [1, 0.605]], [[0.36, 0.605], [0.36, 0.93]]] }, // bumper, boot
  s14: { side: [[[0.6, 0.735], [0.655, 0.58], [0.655, 0.25], [0.6, 0.163], [-0.45, 0.178], [-0.52, 0.25], [-0.575, 0.4], [-0.6, 0.6], [-0.585, 0.76]], [[1.92, 0.435], [1.6, 0.44]], [[-2.15, 0.575], [-1.9, 0.575], [-1.56, 0.5]]], // the model has its own handles, and thin gaps under the door and beside the bonnet that broke up into dashes: these lines lie on them
    right: [[[-1.43, 0.655], [-1.43, 0.745], [-1.56, 0.745], [-1.56, 0.655], [-1.43, 0.655]]],
    top: [[[0.7, 0.9], [0.56, 1.52], [0.33, 2.11], [0, 2.12]], [[0, -1.73], [0.38, -1.69], [0.64, -1.57], [0.67, -2.03]]],
    rear: [[[0, 0.575], [0.9, 0.575]]] },
  rx7: { side: [[[0.55, 0.84], [0.57, 0.6], [0.585, 0.53]], [[0.585, 0.27], [0.55, 0.235], [-0.6, 0.235], [-0.68, 0.3], [-0.75, 0.55], [-0.765, 0.87]], [[1.52, 0.55], [1.97, 0.585]], [[-1.53, 0.6], [-1.95, 0.615], [-2.2, 0.615]]], // door, broken by the black vent, front bumper, rear bumper
    left: [[[-1.55, 0.685], [-1.55, 0.785], [-1.68, 0.785], [-1.68, 0.685], [-1.55, 0.685]]],
    top: [[[0.66, 0.6], [0.62, 1.1], [0.38, 1.54], [0.37, 1.78], [0, 1.8]], [[0.64, -1.05], [0.69, -1.4], [0.69, -1.75], [0.6, -2.06]]], // bonnet inside the pop-up lights, hatch
    rear: [[[0, 0.615], [0.9, 0.615]]] },
  beetle: { side: [[[0.7, 0.96], [0.74, 0.85], [0.75, 0.55], [0.72, 0.42], [0.72, 0.22]], [[-0.52, 0.98], [-0.525, 0.86], [-0.5, 0.66], [-0.43, 0.35]], [[0.75, 0.55], [0.84, 0.72], [0.94, 0.82], [1.05, 0.88], [1.2, 0.905]], [[-0.72, 0.33], [-0.745, 0.4], [-0.745, 0.5], [-0.79, 0.63], [-0.87, 0.76], [-0.97, 0.86], [-1.1, 0.935], [-1.25, 0.965], [-1.4, 0.96], [-1.6, 0.94], [-1.73, 0.93]], [[1.53, 0.625], [1.68, 0.69]], [[-1.45, 0.68], [-1.66, 0.755]]], // door, front and rear wing, bumpers. This model has thin lines of its own; these lie on them, so they do not break up
    right: [[[-1.067, 0.858], [-1.082, 0.889], [-1.122, 0.912], [-1.177, 0.921], [-1.232, 0.912], [-1.272, 0.889], [-1.287, 0.858], [-1.272, 0.826], [-1.232, 0.803], [-1.177, 0.794], [-1.122, 0.803], [-1.082, 0.826], [-1.067, 0.858]]],
    top: [[[0.81, 1], [0.77, 1.1], [0.7, 1.27], [0.655, 1.42], [0.6, 1.65], [0.53, 1.8], [0.47, 1.95], [0.4, 2.01], [0.25, 2.07], [0, 2.115]]],
    rear: [[[0, 0.725], [0.35, 0.718], [0.43, 0.73], [0.47, 0.77], [0.52, 0.86], [0.57, 0.94], [0.58, 1.02]], [[0.79, 0.755], [0.85, 0.72], [0.89, 0.68]]] },
};
const KINDS = Object.keys(SEAMS), gaps = (list, p) => (list || []).flatMap(c => c.slice(1).map((b, i) => `d = min(d, gap(${p}, J, vec4(${[...c[i], ...b].map(v => v.toFixed(3)).join(', ')})));`)).join(' ');
// For pixelate, one shader for all cars: skin is the number of the car on its body, 0 on everything else
export const LINES = { vary: 'attribute float skin; varying float vSkin; varying vec3 vP, vO;', bend: 'vSkin = skin; vP = position; vO = normal;',
  // J: turns metres on the car into pixels. With it a line is one pixel wide at any distance and any angle
  head: `float gap(vec2 p, mat2 J, vec4 s){ vec2 a = J * (s.xy - p), b = J * (s.zw - p) - a; return length(a - b * clamp(dot(a, b) / dot(b, b), -1.0, 0.0)); }
    float seam(int car, vec3 p, vec3 n, vec3 dx, vec3 dy){ float d = 99.0; bool left = p.x > 0.0; vec3 m = vec3(left ? 1.0 : -1.0, 1.0, 1.0); p *= m; dx *= m; dy *= m;
      if (abs(n.x) > 0.5) { mat2 J = inverse(mat2(dx.zy, dy.zy)); ${KINDS.map((k, i) => `if (car == ${i + 1}) { ${gaps(SEAMS[k].side, 'p.zy')} if (left) { ${gaps(SEAMS[k].left, 'p.zy')} } else { ${gaps(SEAMS[k].right, 'p.zy')} } }`).join(' ')} }
      if (n.y > 0.6) { mat2 J = inverse(mat2(dx.xz, dy.xz)); ${KINDS.map((k, i) => `if (car == ${i + 1}) { ${gaps(SEAMS[k].top, 'p.xz')} }`).join(' ')} }
      if (n.z < -0.5) { mat2 J = inverse(mat2(dx.xy, dy.xy)); ${KINDS.map((k, i) => `if (car == ${i + 1}) { ${gaps(SEAMS[k].rear, 'p.xy')} }`).join(' ')} } return d; }\n`,
  seat: 'if (vSkin > 0.5) { vec3 dx = dFdx(vP), dy = dFdy(vP); float wide = min(length(dx), length(dy)); if (wide < 0.045 && seam(int(vSkin + 0.5), vP, normalize(vO), dx, dy) < 0.55) st.y -= wide < 0.02 ? 2.0 : 1.0; } /* weaker further away, then gone */' };
// Only the skin of the body has lines, not the wings and other parts in the same paint
export const markSkin = (body, kind) => { for (const o of body.children) if (o.name === 'body') o.traverse(q => { if (q.isMesh && /^paint/.test(q.material.name)) q.geometry.setAttribute('skin', new THREE.Float32BufferAttribute(new Float32Array(q.geometry.attributes.position.count).fill(KINDS.indexOf(kind) + 1), 1)); }); };
