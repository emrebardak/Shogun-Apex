// Puts the map together. Only the stretch between FROM and TO is finished for now.
import { makeLand } from './land.js'; import { streetMaterial, makeStreet, makeGround } from './street.js'; import { makeThings } from './things.js'; import { polesOf } from './places.js'; import { makePlants, makePetals, show } from './plants.js';
export const FROM = 4680, TO = 6000;
export async function makeWorld(view, road, data) {
  const { scene } = view, land = makeLand(road, data), stone = streetMaterial(); let box = [1e9, 1e9, -1e9, -1e9]; for (let i = FROM / 2; i <= TO / 2; i++) box = [Math.min(box[0], road.x[i] - 90), Math.min(box[1], road.z[i] - 90), Math.max(box[2], road.x[i] + 90), Math.max(box[3], road.z[i] + 90)];
  const t = [performance.now()], poles = polesOf(road, land, FROM, TO), plants = makePlants(view.renderer, scene, road, land, box, FROM, TO, poles); t.push(performance.now()); const { posts } = makeStreet(scene, road, land, stone, plants.pinkAt, FROM, TO), things = makeThings(scene, road, land, posts, poles, FROM, TO); t.push(performance.now()); makeGround(scene, road, land, streetMaterial(0), plants.pinkAt, box); t.push(performance.now()); const petals = makePetals(scene, land, plants.trees);
  return { box, land, plants, times: t.slice(1).map((v, i) => v - t[i] | 0), height: (x, z) => land.height(x, z), update(camera, dt) { petals.update(camera.position, dt, view.renderer.domElement.height / 2 / Math.tan(camera.fov * Math.PI / 360)); show(plants.cells, camera.position); show(things.cells, camera.position); } };
}
