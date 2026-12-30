// What the leaderboard and the game both have to know. A board is a run in one season with one tune, all cars together. The grip tune is ranked by time, the drift tune by points.
export const boardOf = (run, snow, race) => `${run}${snow ? '-snow' : ''}${race ? '-grip' : ''}`;
export const NAME = /^(?=.*[\p{L}\d])[\p{Script=Latin}\d ._-]{2,14}$/u; // the letters that the game's font has
export const tidy = v => typeof v === 'string' ? v.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
