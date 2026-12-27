// Puts the map together. Trees, grass and ground come ready from data/world.bin (npm run bake)
import { makeLand } from './land.js'; import { streetMaterial, makeStreet, makeGround } from './street.js'; import { makeThings } from './things.js'; import { polesOf, spotsOf, boxOf, pinkOf, unpack } from './places.js'; import { makePlants, makePetals, show } from './plants.js';
export const FROM = 0, TO = 7756;
export async function makeWorld(view, road, data, baked) {
  const { scene } = view, land = makeLand(road, data), box = boxOf(road), P = unpack(baked), pink = pinkOf(P.cherry), spots = spotsOf(road, land), poles = polesOf(road, land, FROM, TO, spots), t = [performance.now()], tick = () => t.push(performance.now());
  const plants = makePlants(view.renderer, scene, P); tick(); const { posts } = makeStreet(scene, road, land, streetMaterial(), pink, FROM, TO, spots), things = makeThings(scene, road, land, posts, poles, FROM, TO, spots); tick(); makeGround(scene, road, land, streetMaterial(0), P.ground, box); tick(); const petals = makePetals(scene, land, plants.trees);
  return { box, land, plants, spots, poles, times: t.slice(1).map((v, i) => v - t[i] | 0), height: (x, z) => land.height(x, z), update(camera, dt) { petals.update(camera.position, dt, view.renderer.domElement.height / 2 / Math.tan(camera.fov * Math.PI / 360)); plants.eye.copy(camera.position); show(plants.cells, camera.position); show(things.cells, camera.position); } };
}
