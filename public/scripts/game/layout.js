// Puts the page's own parts where sizes.js says they go: the canvas, the title, the birds and the invisible buttons.

import { kept } from '../art/shapes.js';
import { FLY_H, FLY_W } from '../art/sunset-scene.js';
import { air, minis } from './birds.js';
import { $, calm } from './helpers.js';
import { propBox, props, rollBox, rollProps, shout } from './scenery.js';
import { birdBox, H, h, lift, measure, mx, ph, roomy, rows, S, VH, VW, w } from './sizes.js';

export function layout() {
  measure();
  const cv = $('scene');
  cv.width = w;
  cv.height = h;
  cv.style.width = w * S + 'px';
  cv.style.height = h * S + 'px';
  for (const k in kept) if (/^([pb]|h|phome|sky|cl)\d/.test(k)) delete kept[k];
  document.body.classList.toggle('rows', rows);
  {
    const m = $('mag').style;
    m.left = H.mx * S + 'px';
    m.bottom = (h - H.my - H.mh) * S + 'px';
    m.width = H.mw * S + 'px';
    m.height = (H.mh - 3) * S + 'px';
  }
  for (const [prop, [x, y, a, b]] of [
    ...Object.entries(props.home).map(([k, b]) => [b, propBox[k]()]),
    ...Object.entries(props.roll).map(([k, b]) => [b, roomy ? propBox[k]() : [0, 0, 0, 0]]),
    ...Object.entries(rollProps).map(([k, b]) => [b, roomy ? [0, 0, 0, 0] : rollBox[k]()]),
  ]) {
    const o = prop.style;
    prop.hidden = !a;
    o.left = x * S + 'px';
    o.bottom = (h - y - b) * S + 'px';
    o.width = a * S + 'px';
    o.height = b * S + 'px';
  }
  shout.style.left = (H.cards + 22) * S + 'px';
  shout.style.bottom = (h - H.cardsY + 1) * S + 'px';
  const five = $('five').style;
  const z = !rows ? S : calm ? (ph ? 1.5 : 2) : air(), per = Math.max(1, Math.min(ph ? 2 : 3, Math.floor((VW - 16) / birdBox(z).w)));
  document.body.classList.toggle('fly', rows && !calm);
  five.setProperty('--col', Math.min((VW - 16) / per, 300) + 'px');
  five.setProperty('--drop', rows ? '0px' : Math.max(0, Math.min(150, VH - 33 - 144 - FLY_H * S - 46 - 120)) + 'px');
  five.maxWidth = rows ? per * 300 + 'px' : '';
  minis.forEach((m) => {
    m.cv.style.width = FLY_W * z + 'px';
    if (!rows || calm) m.cv.parentNode.style.cssText = '';
  });
  const L = $('lever').style;
  // tapping the machine pulls it, and so does a second piece on its right that covers only the lever
  L.left = mx * S + 'px';
  L.bottom = (8 + lift) * S + 'px';
  L.width = 61 * S + 'px';
  L.height = 108 * S + 'px';
  $('stick').style.cssText = `left:${(mx + 61) * S}px;bottom:${(45 + lift) * S}px;width:${16 * S}px;height:${46 * S}px`;
}
