// The sliders for the drift, the camera and the car's sounds, for the game's menu and the test world (tools/drift.html)
import { TUNE, SNOW } from './drift.js'; import { VIEW } from './camera.js'; import { LOUD } from './sound.js';
const w = s => s; // marks a text of the game's menu, which has a Turkish version
export const ROWS = [ // title, the values, then: key, name, unit, from, to, step
  [w('Car sounds'), LOUD, ['volume', 'Volume', '%', 0, 100, 5], ['engine', w('Engine'), '%', 0, 200, 5], ['turbo', w('Turbo'), '%', 0, 200, 5], ['bangs', w('Exhaust bangs'), '%', 0, 200, 5], ['tyres', w('Tyres'), '%', 0, 200, 5]],
  [w('Drift'), TUNE, ['hold', w('Gas start: hold time'), 's', 0.1, 1, 0.05], ['from', w('Gas start: speed'), 'km/h', 20, 90, 5], ['gain', w('Angle gain'), '°/s', 15, 90, 5], ['max', w('Maximum angle'), '°', 30, 60, 1], ['grip', w('Cornering in a drift'), 'm/s²', 5, 18, 0.5], ['scrub', w('Speed lost to angle'), 'm/s²', 3, 20, 0.5], ['fade', w('Straightening time'), 's', 0.8, 3, 0.1], ['swap', w('Side switch time'), 's', 0.5, 1, 0.05], ['spin', w('Time until a spin'), 's', 0.5, 6, 0.5]],
  [w('On snow, compared with asphalt'), SNOW, ['snowGrip', w('Cornering'), '%', 30, 100, 1], ['snowStop', w('Braking'), '%', 25, 100, 1], ['snowPull', w('Pull of the engine'), '%', 30, 100, 1], ['snowScrub', w('Speed lost to angle'), '%', 20, 100, 1]],
  [w('Camera'), VIEW, ['back', w('Distance'), 'm', 4, 12, 0.2], ['up', w('Height'), 'm', 1, 5, 0.1], ['side', w('Shows side of car'), '', 0, 1, 0.05], ['quick', w('Follows how quickly'), '', 2, 12, 0.5], ['shake', 'Shake at the limiter', '', 0, 10, 0.5]]];
const FIRST = ROWS.map(([, o]) => ({ ...o })), each = f => ROWS.forEach(([, o, ...rows], i) => rows.forEach(([k, , , a, b]) => f(o, k, FIRST[i][k], a, b)));
export const add = row => { ROWS.push(row); FIRST.push({ ...row[1] }); }; // for a page with more sliders than the game
export const all = () => Object.assign({}, ...ROWS.map(r => r[1])), changed = () => { const out = {}; each((o, k, first) => { if (o[k] !== first) out[k] = o[k]; }); return out; }; // only what the player moved, so better start values still reach everyone
export const restore = old => each((o, k, first, a, b) => { const v = old?.[k]; o[k] = typeof v === 'number' && v >= a && v <= b ? v : first; }); // nothing given: the start values
