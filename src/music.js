// The music: four songs by DOS-88, one after the other, with a volume of its own. The browser streams them, so they cost no loading time.
export const SONGS = [['race-to-mars', 'Race To Mars'], ['synthetic-dreams', 'Synthetic Dreams'], ['captains-log', "Captain's Log"], ['city-lights', 'City Lights']];
export function createMusic(onSong = () => {}) {
  const player = new Audio(); player.preload = 'none'; let at = Math.random() * SONGS.length | 0, on = true, volume = 0.5, awake = false, quiet = false, bad = 0;
  const load = i => { at = i % SONGS.length; player.src = `./assets/music/${SONGS[at][0]}.mp3`; }, run = () => { if (awake && on && !quiet && !document.hidden && bad < SONGS.length) player.play().then(() => { bad = 0; }, () => {}); else player.pause(); }; // the browser refuses before the first click: then the next one tries again
  const next = () => { load(at + 1); run(); if (awake && on && !quiet) onSong(SONGS[at][1]); }; load(at); player.addEventListener('ended', next); player.addEventListener('error', () => { if (++bad < SONGS.length) next(); }); document.addEventListener('visibilitychange', run); const loud = () => { player.volume = Math.min(1, volume * volume); }; loud();
  return { next, wake() { if (!awake || player.paused) { awake = true; run(); } }, set(v, l = volume) { on = v; volume = Math.max(0, Math.min(1, l)); loud(); run(); }, hush(v) { quiet = v; run(); }, get on() { return on; }, get volume() { return volume; }, get song() { return SONGS[at][1]; }, get playing() { return !player.paused; }, player }; // hush: all sound is off
}
