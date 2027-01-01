// Only on this computer: tools/dev.mjs puts this into the game, so everything in the shops can be bought and tried. It never goes on the site
if (!(+localStorage.getItem('touge-coins') >= 999999)) localStorage.setItem('touge-coins', 999999);
