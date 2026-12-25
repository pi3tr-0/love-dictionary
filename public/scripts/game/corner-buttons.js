// The pictures on the buttons in the corner, and the show x button.

import { disc, grid, K } from '../art/shapes.js';
import { arrowIcon, bookIcon } from '../art/sprites.js';
import { save, saved } from './collection.js';
import { drawBook, finding, search } from './dictionary.js';
import { $ } from './helpers.js';
import { S } from './sizes.js';

// no words on it: green and raised when off, pink and pushed in when on
const plain = (on, held) =>
  grid(24, 24, (p) => {
    const [a, l, d] = on ? ['#d64f66', '#ee8a98', '#8c2740'] : ['#5fbf6e', '#a5e3ad', '#35843f'], y = held ? 12 : on ? 11 : 9;
    disc(p, 12, 12, 10, K);
    disc(p, 12, 12, 9, '#7c78a6');
    disc(p, 12, 11, 9, '#c9c2dc');
    disc(p, 12, 11, 7, K);
    const flat = on || held;
    if (!flat) disc(p, 12, 11, 6, d);
    disc(p, 12, y, flat ? 6 : 7, K);
    if (!flat) disc(p, 12, y + 1, 6, d);
    disc(p, 12, y, held ? 5 : 6, held ? d : a);
    if (held) disc(p, 12, y, 4, a);
    p.r(9, y - 5, 5, 1, l);
    p.r(7, y - 3, 1, 2, l);
  });
export const put = (b, c) => {
  c.style.width = c.width * S + 'px';
  b.replaceChildren(c);
};
put($('back'), arrowIcon());
put($('toBook'), bookIcon());
export const xDraw = (b, held) => {
    put(b, plain(saved.x, held));
    b.setAttribute('aria-label', saved.x ? 'hide x' : 'show x');
  },
  xs = [...document.querySelectorAll('.xt')];
for (const b of xs) {
  xDraw(b, false);
  b.onclick = () => {
    saved.x = !saved.x;
    save();
    xs.forEach((b) => xDraw(b, false));
    if ($('book').open) { drawBook(); if (finding()) search(); }
  };
}
