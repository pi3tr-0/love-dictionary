// The heart button that saves a note to her favorites.

import { grid, INK } from '../art/shapes.js';
import { PAL, SYM } from '../art/sprites.js';
import { faved, setFav } from './collection.js';

// Her page never names the tiers, it only shows their colours.
export const COLOR_NAME = { common: 'blue', rare: 'red', mythical: 'gold' };
export const heartArt = (on) => grid(11, 10, (p) => p.map(0, 0, SYM.heart, on ? PAL : { K: INK, W: '#fffaf0', R: '#fffaf0', r: '#e3d3da' }));
export const heart = (b, n, z, after) => {
  const set = () => {
    const on = faved(n), c = heartArt(on);
    c.style.width = 11 * z + 'px';
    b.setAttribute('aria-label', 'favorite');
    b.setAttribute('aria-pressed', on);
    b.replaceChildren(c);
  };
  b.type = 'button';
  b.onclick = () => {
    setFav(n, !faved(n));
    set();
    after?.();
  };
  set();
  return b;
};
