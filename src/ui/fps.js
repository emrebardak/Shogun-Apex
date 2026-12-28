// The FPS box: twice a second the numbers, and one bar for each of the last 180 pictures. The line is 60 pictures a second; a higher bar took longer.
//   add(now) once for every picture that is drawn. It only counts, showing it costs almost nothing
import { t } from './lang.js';
export function makeFps(el = document.createElement('div')) {
  el.id = 'fps'; el.innerHTML = '<b>0</b> FPS <span></span><canvas width="180" height="50"></canvas>'; const [number, slow, canvas] = el.children, g = canvas.getContext('2d'), times = []; let last = 0, since = 0;
  return { el, clear() { times.length = 0; last = 0; }, add(now) { const gap = now - last; last = now; if (gap > 1000) return; /* the first one, or the page was hidden */ times.push(gap); if (times.length > 180) times.shift(); if (el.hidden || now - since < 500) return; since = now;
    number.textContent = Math.round(times.length * 1000 / times.reduce((a, b) => a + b, 0)); slow.textContent = `${t('slowest')} ${Math.round(Math.max(...times))} ms`;
    g.clearRect(0, 0, 180, 50); times.forEach((v, i) => { g.fillStyle = v < 17.5 ? '#7fd08a' : v < 34 ? '#ff9a4a' : '#ff4f5e'; const h = Math.min(50, v * 1.5); g.fillRect(i, 50 - h, 1, h); }); g.fillStyle = '#ffeccb88'; g.fillRect(0, 25, 180, 1); } };
}
