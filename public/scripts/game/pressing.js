// The pressing animation.

import { grid, INK } from '../art/shapes.js';
import { arrowIcon } from '../art/sprites.js';
import { put, xDraw } from './corner-buttons.js';

// every button sinks while it is held and springs back when let go. A quick tap still shows the whole push:
// what the button does waits until it has come back up, about a sixth of a second
const sunkArrow = () =>
  grid(19, 19, (p) => {
    p.box(0, 3, 19, 16, '#b3abc9');
    p.r(2, 16, 15, 1, '#dcd6ea');
    p.box(1, 3, 17, 14, '#fff4d6');
    p.r(2, 15, 15, 1, '#d9b98a');
    p.map(4, 5, ['....K......', '...KK......', '..KKKKKKKKK', '.KKKKKKKKKK', '..KKKKKKKKK', '...KK......', '....K......'], { K: INK });
  });
const heldArt = (b, on) => {
    if (b.id == 'back') put(b, on ? sunkArrow() : arrowIcon());
    else if (b.matches('.xt')) xDraw(b, on);
  },
  SINK = 110,
  SPRING = 70;
let held = null;
const press = (b) => {
  b.classList.remove('spring');
  b.classList.add('down');
  b.since = performance.now();
  heldArt(b, true);
};
const letGo = (b) => {
  if (!b.classList.contains('down')) return;
  b.classList.remove('down');
  heldArt(b, false);
  b.classList.add('spring');
  setTimeout(() => b.classList.remove('spring'), 240);
};
addEventListener('pointerdown', (e) => {
  const b = e.button == 0 && e.target.closest?.('button');
  if (b && !b.disabled && !b.matches('.prop')) { held = b; press(b); }
}, true);
for (const k of ['pointerup', 'pointercancel', 'blur'])
  addEventListener(k, () => {
    const b = held;
    held = null;
    if (b) setTimeout(() => { if (!b.waits && held != b) letGo(b); }, Math.max(0, SINK - (performance.now() - b.since)));
  }, k != 'blur');
addEventListener('click', (e) => {
  const b = e.isTrusted && e.target.closest?.('button');
  if (!b || b.matches('.prop')) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if (b.waits) return;
  b.waits = true;
  if (!b.classList.contains('down')) press(b);
  setTimeout(() => {
    letGo(b);
    setTimeout(() => {
      b.waits = false;
      b.click();
    }, SPRING);
  }, Math.max(0, SINK - (performance.now() - b.since)));
}, true);
