// The pressing animation.

import { arrowIcon } from '../art/sprites.js';
import { put, xDraw } from './corner-buttons.js';

// every button sinks while it is held and springs back when let go. A quick tap still shows the whole push:
// what the button does waits until it has come back up, about a sixth of a second
const heldArt = (b, on) => {
    if (b.id == 'back') put(b, arrowIcon(on));
    else if (b.matches('.xt')) xDraw(b, on);
  },
  SINK = 110,
  SPRING = 70;
// how much longer a button has to stay down
const rest = (b) => Math.max(0, SINK - (performance.now() - b.since));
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
    if (b) setTimeout(() => { if (!b.waits && held != b) letGo(b); }, rest(b));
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
  }, rest(b));
}, true);
