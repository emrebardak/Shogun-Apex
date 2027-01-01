// What the leaderboard and the game both have to know. A board is a run in one season with one tune, all cars together. The grip tune is ranked by time, the drift tune by points.
export const RULES = 2; // how points are counted (src/drift/points.js). When that changes so much that old points cannot be compared, one more: every list of points starts again under a new name, and a page with the old rules is refused
export const boardOf = (run, snow, race) => `${run}${snow ? '-snow' : ''}${race ? '-grip' : '-v' + RULES}`;
export const oldBoardOf = (run, snow) => `${run}${snow ? '-snow' : ''}`; // the points from before 2027. Nothing is added any more, they can only be looked at
export const NAME = /^(?=.*[\p{L}\d])[\p{Script=Latin}\d ._-]{2,14}$/u; // the letters that the game's font has
export const tidy = v => typeof v === 'string' ? v.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
