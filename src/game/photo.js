// The share picture: what the game shows now, enlarged by whole pixels, with the points written on it.
import { t } from '../ui/lang.js';
const { min, max, ceil, floor, round } = Math;
export const file = async c => new File([await (await fetch(c.toDataURL('image/png'))).blob()], 'shogun-apex.png', { type: 'image/png' }); // toBlob waits until the browser has nothing to do, up to 4 s while the game runs

// Call it right after the picture was drawn: the browser forgets it at the end of the same moment. A phone held upright gives a tall picture
export function grab(view) {
  const w = view.width - 2, h = view.height - 2, shape = w > h ? 16 / 9 : 4 / 5, cw = floor(min(w, h * shape)), ch = floor(min(h, w / shape)), k = max(1, ceil(1280 / cw)), c = Object.assign(document.createElement('canvas'), { width: cw * k, height: ch * k }), g = c.getContext('2d'); // the canvas has one pixel more on every side than the screen
  g.imageSmoothingEnabled = false; g.drawImage(view, 1 + floor((w - cw) / 2), 1 + floor((h - ch) / 2), cw, ch, 0, 0, c.width, c.height); return c;
}
export async function label(c, big, unit, small) { // big and unit: 12,340 points. small: what was driven
  const g = c.getContext('2d'), W = c.width, H = c.height, u = min(W, H) / 1080, edge = 48 * u; try { await document.fonts.load('40px Jersey', `Shōgun ${small}`); } catch {} /* then with another font */
  const shade = g.createLinearGradient(0, H * 0.66, 0, H); shade.addColorStop(0, '#1b142400'); shade.addColorStop(1, '#1b1424e0'); g.fillStyle = shade; g.fillRect(0, H * 0.66, W, H);
  const put = (text, x, y, size, colour, side = 'left', room = W - 2 * edge) => { g.textAlign = side; g.font = `${round(size * u)}px Jersey, monospace`; const wide = g.measureText(text).width; if (wide > room) g.font = `${floor(size * u * room / wide)}px Jersey, monospace`; const d = max(2, round(size * u / 16)); g.fillStyle = '#1b1424'; g.fillText(text, x + d, y + d); g.fillStyle = colour; g.fillText(text, x, y); return g.measureText(text).width; };
  put('Shōgun Apex', edge, edge + 76 * u, 104, '#ff9a4a'); put(small, edge, H - edge, 52, '#ffeccb', 'left', W > H ? W * 0.62 : W - 2 * edge); if (big) { const x = put(big, edge, H - edge - 66 * u, 170, '#ffeccb'); if (unit) put(unit, edge + x + 22 * u, H - edge - 66 * u, 72, '#ff9a4a'); }
  put(location.host, W - edge, W > H ? H - edge : edge + 76 * u, 44, '#ffeccb', 'right', W * 0.4); return c;
}
export const text = () => `Shōgun Apex, ${t('a drift game for the browser')}: ${location.origin}`;
