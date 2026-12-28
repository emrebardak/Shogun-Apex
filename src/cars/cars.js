// The five cars, only as something to look at. Made by tools/bake-car.mjs
import { GLTFLoader } from '../../lib/addons/loaders/GLTFLoader.js'; import { pixelate, LIES } from '../look/pixel.js';
const PAINT = { ae86: ['#e4e8e6', '#1c1f27'], r34: ['#2350d8'], s14: ['#d8402c'], rx7: ['#f2b21c'], brz: ['#2fae9c'] };
export async function loadCar(kind, paint = PAINT[kind][0]) {
  const car = (await new GLTFLoader().loadAsync(`./assets/cars/${kind}.glb`)).scene, mats = {}; car.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material = mats[o.material.name] ??= pixelate(o.material, { snow: LIES }); } });
  for (const o of [...car.children]) if (/^(spoiler|exhaust)_/.test(o.name)) car.remove(o); // parts to choose, only for the driven car
  mats.paint.color.set(paint); if (mats.paint_2 && PAINT[kind][1]) mats.paint_2.color.set(PAINT[kind][1]); return car;
}
