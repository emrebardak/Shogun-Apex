// The keyboard. Places of keys, not letters, so it works on every layout. steer, look: left is positive. The arrows turn the camera, they do not drive.
const down = new Set(), once = new Set(), BY = { gas: ['KeyW'], brake: ['KeyS'], left: ['KeyA'], right: ['KeyD'], lookLeft: ['ArrowLeft'], lookRight: ['ArrowRight'], lookBack: ['ArrowDown'], ahead: ['ArrowUp'], hand: ['Space'], up: ['KeyE'], down: ['KeyQ'] };
const TAKE = new Set([...Object.values(BY).flat()]); let other = () => {};
addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey) return; if (TAKE.has(e.code)) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) once.add(e.code); down.add(e.code); } else if (!e.repeat) other(e.code, true); });
addEventListener('keyup', e => { down.delete(e.code); other(e.code, false); }); addEventListener('blur', () => down.clear());
const on = n => BY[n].some(k => down.has(k)), hit = n => BY[n].some(k => once.has(k));
export const onKey = f => { other = f; };
export const keys = () => ({ gas: +on('gas'), brake: +on('brake'), steer: on('left') - on('right'), hand: on('hand'), look: on('lookLeft') - on('lookRight'), back: on('lookBack'), ahead: on('ahead'), up: hit('up'), down: hit('down') });
export const used = () => once.clear(); // the presses have reached the car
