// Puts the map together. For now the plain grey road, in the new look.
import { greyWorld } from './grey.js'; import { pixelate } from '../look/pixel.js';
export async function makeWorld(view, road, land) { greyWorld(view.scene, road); const seen = new Set(); view.scene.traverse(o => { const m = o.material; if (m?.isMeshStandardMaterial && !seen.has(m)) { seen.add(m); pixelate(m); } }); return { height: () => -1e9, update() {} }; }
