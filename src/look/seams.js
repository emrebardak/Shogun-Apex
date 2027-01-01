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
  beetle: { side: [[[-0.518, 1.018], [-0.54, 0.9], [-0.525, 0.75], [-0.49, 0.571], [-0.44, 0.375]], [[0.707, 0.982], [0.732, 0.911], [0.743, 0.786], [0.746, 0.571], [0.74, 0.45], [0.72, 0.36]], [[0.93, 1.005], [1.025, 0.886]], [[1.5, 0.65], [1.68, 0.714]], [[-1.67, 0.768], [-1.57, 0.732], [-1.457, 0.679]], [[0.748, 0.557], [0.786, 0.643], [0.843, 0.743], [0.933, 0.829], [1.03, 0.876], [1.143, 0.929], [1.286, 0.938], [1.43, 0.919], [1.595, 0.876]], [[-0.729, 0.362], [-0.738, 0.429], [-0.771, 0.571], [-0.833, 0.705], [-0.929, 0.833], [-1.04, 0.905], [-1.167, 0.952], [-1.333, 0.97], [-1.452, 0.967], [-1.571, 0.943], [-1.667, 0.91]]],
    right: [[[-1.065, 0.865], [-1.08, 0.898], [-1.12, 0.922], [-1.175, 0.93], [-1.23, 0.922], [-1.27, 0.898], [-1.285, 0.865], [-1.27, 0.832], [-1.23, 0.808], [-1.175, 0.8], [-1.12, 0.808], [-1.08, 0.832], [-1.065, 0.865]]],
    top: [[[0.72, 0.94], [0.65, 1.325], [0.575, 1.65], [0.515, 1.8], [0.47, 1.95], [0.435, 2.08], [0.325, 2.105], [0, 2.12]]], rear: [[[0.58, 1.02], [0.575, 0.915], [0.47, 0.705], [0, 0.7]]] }, // side: door, bonnet, bumpers, front and rear wing. This model has thin lines of its own; these lie on them, so they do not break up
  hilux: { side: [[[-0.2, 1.815], [-0.227, 1.615], [-0.238, 1.385], [-0.238, 0.846], [-0.22, 0.785], [-0.185, 0.769], [0.777, 0.769], [0.83, 0.79], [0.858, 0.885], [0.896, 1.146], [0.9, 1.27], [0.88, 1.385]], [[-0.22, 1.023], [0.87, 1.023]], [[-0.91, 1.023], [-0.38, 1.023]]], // door, the fold along it and along the bed. On the thin lines of the model too
    right: [[[-0.965, 1.1], [-0.965, 1.21], [-0.985, 1.225], [-1.12, 1.225], [-1.14, 1.2], [-1.145, 1.1], [-1.12, 1.068], [-0.985, 1.068], [-0.965, 1.1]]],
    top: [[[0.705, 1], [0.687, 1.94]]], rear: [[[0.695, 1.26], [0.695, 0.94], [0, 0.94]]] }, // tailgate
  fukuro: {}, // its panel lines are in the model itself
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
