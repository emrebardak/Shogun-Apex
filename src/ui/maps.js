// The map screen: a picture card for each map, and under them the themes, a season with its sky. Another map needs the page again, a theme changes at once.
import { t, keep, kept } from './lang.js';
const w = s => s, el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; };
export const MAPS = { // the key is what the browser remembers and how the pictures in assets/maps are called: key-season-sky.webp
  haruna: { name: w('Mount Haruna'), text: w('Mountain road, 7.7 km downhill') },
  ring: { name: w('Kirifuri Circuit'), text: w('Drift track, 1 km a lap') },
  coast: { name: w('Coast road'), text: w('Cliffs, canyon and sea, 5 km, free drive') },
  city: { name: w('City'), text: w('Free drive in a night city') },
};
export const THEMES = [w('spring'), w('winter')].flatMap(season => ['sunset', 'night', 'rain'].map(sky => [season, sky]));
export const chosen = key => Object.hasOwn(MAPS, key ?? '') ? key : 'haruna'; // which map a remembered key means
export const sayTheme = (season, sky) => `${t(season)}, ${t(season === 'winter' && sky === 'rain' ? 'snowfall' : sky)}`; export const picture = (map, season, sky) => el('img', { src: `./assets/maps/${map}-${season}-${sky}.webp`, alt: '', width: 320, height: 180 });

// In the main menu: what is chosen now, and the way to the screen
export const mapCard = (season, sky, open) => { const map = chosen(kept('map')); return el('button', { className: 'card here', onclick: open }, picture(map, season, sky), el('span', {}, el('b', {}, t(MAPS[map].name)), sayTheme(season, sky), el('i', {}, t(w('Change map or theme'))))); };

export function mapSheet(season, sky, pick, leave) { // pick(season, sky): a theme was chosen. leave(map): ms to wait before the page loads again, while the name is said
  const now = chosen(kept('map')), card = (on, set, ...kids) => el('button', { className: `card${on ? ' on' : ''}`, ariaPressed: String(on), ...set }, ...kids);
  return [el('div', { className: 'cards maps' }, ...Object.entries(MAPS).map(([k, m]) => card(k === now, { onclick() { if (k === now) return; keep('map', k); setTimeout(() => location.reload(), leave(k)); } }, picture(k, season, sky), el('span', {}, el('b', {}, t(m.name)), t(m.text))))),
    el('h2', {}, t(w('Theme'))), el('div', { className: 'cards' }, ...THEMES.map(([s, k]) => card(s === season && k === sky, { onclick: () => pick(s, k) }, picture(now, s, k), el('span', {}, sayTheme(s, k)))))];
}
