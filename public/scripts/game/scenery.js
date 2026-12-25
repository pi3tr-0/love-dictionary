// The things in the scenes she can tap: the table on the home screen, and the plant, magazine and dog beside the machine.

import { chain } from '../art/home-scene.js';
import { tail } from '../art/sprites.js';
import { ACT, playing } from '../art/taps.js';
import { $, calm, el } from './helpers.js';
import { H, h, lift, mx, rollSpots, w } from './sizes.js';

// invisible buttons over the ball, the cups, the tickets and the necklace
export const propBox = {
  ball: () => [H.ball - 20, H.ballY - 38, 42, 41],
  cheers: () => [H.cup - 2, H.b + H.set - 39, 43, 43],
  tickets: () => (H.tix ? [H.tix, H.tixY, 40, 25] : [0, 0, 0, 0]),
  cards: () => (H.dog ? [H.cards, H.cardsY, 45, 27] : [0, 0, 0, 0]),
  dog: () => (H.dog ? [H.dog, H.b - 43, 46, 60] : [0, 0, 0, 0]),
  mags: () => (H.mags ? [H.mags, H.magsY - 74, 46, 75] : [0, 0, 0, 0]),
  diamond: () => { const [a, b] = chain(H, w); return [H.neck - a - 3, H.neckY - b - 3, 2 * a + 8, 2 * b + 25]; },
};
// an invisible button over something drawn in the scene
const prop = (name, on) => {
  const b = el('button', 'prop');
  b.type = 'button';
  b.setAttribute('aria-label', name);
  $(on).append(b);
  return b;
};
export const props = Object.fromEntries(
  Object.entries({
    mags: 'magazine', ball: 'basketball', cheers: 'coke and diet coke', tickets: 'game tickets',
    cards: 'playing cards', dog: 'dog', diamond: 'diamond necklace',
  }).map(([k, name]) => {
    const b = prop(name, 'home');
    b.onclick = () => {
      if (calm && k != 'diamond' && k != 'cards') return;
      if (!(playing[k] < ACT[k].again)) playing[k] = 0;
    };
    return [k, b];
  }),
);
// the magazine stays open until it is tapped again. k is how far open it is
export const issue = { open: false, k: 0 };
let leaves = [];
const shakeFern = () => {
  if (calm) return;
  const f = h - lift;
  for (let i = 0; i < 5; i++)
    leaves.push({
      x: rollSpots().fern - 13 + Math.random() * 26,
      y: f - 54 + Math.random() * 12,
      to: f - 21 + Math.random() * 9,
      t: -Math.random() * 0.35,
      way: Math.random() * 7,
      c: ['#58b368', '#3c944e', '#7ccb7a'][i % 3],
    });
  leaves = leaves.slice(-40);
};
// a leaf sways down to the table, rests there and fades
const FALL = 22, REST = 0.9, FADE = 0.6;
export const dropLeaves = (p) => {
  for (const l of leaves) {
    if (l.t < 0) continue;
    const lands = (l.to - l.y) / FALL,
      t = Math.min(l.t, lands),
      x = Math.round(l.x + 4 * Math.sin(l.way + t * 3.4)),
      y = Math.round(l.y + t * FALL),
      tilt = l.t < lands && Math.sin(l.way + t * 6.8) > 0;
    p.g.globalAlpha = Math.ceil(4 * Math.min(1, Math.max(0, (lands + REST + FADE - l.t) / FADE))) / 4;
    p.r(x, y, 3, 1, l.c);
    p.r(tilt ? x + 1 : x - 1, y + (tilt ? -1 : 1), 3, 1, '#1f5c33');
    p.g.globalAlpha = 1;
  }
};
export const playRoll = (dt) => {
  issue.k = calm ? +issue.open : Math.min(1, Math.max(0, issue.k + (issue.open ? dt : -dt) / 0.5));
  for (const l of leaves) l.t += dt;
  leaves = leaves.filter((l) => l.t < (l.to - l.y) / FALL + REST + FADE);
};
export const rollBox = {
  fern: () => {
    const x = rollSpots().fern, a = Math.max(x - 15, mx + 74);
    return [a, h - lift - 66, x + 16 - a, 48];
  },
  mags: () => [rollSpots().mags + 1, h - lift - 45, 28, 43],
  pup: () => [rollSpots().dog + 89, h - lift - 33, 22, 25],
};
export const rollProps = Object.fromEntries(Object.entries({ fern: 'plant', mags: 'magazine', pup: 'dog' }).map(([k, name]) => {
  const b = prop(name, 'roll');
  if (k == 'mags') b.setAttribute('aria-expanded', false);
  b.onclick = () => {
    if (k == 'mags') {
      issue.open = !issue.open;
      b.setAttribute('aria-expanded', issue.open);
      return;
    }
    if (playing[k] < ACT[k].again) return;
    playing[k] = 0;
    if (k == 'fern') shakeFern();
  };
  return [k, b];
}));
export const shout = el('p', 'shout');
shout.setAttribute('role', 'status');
shout.hidden = true;
$('home').append(shout);
// what sits on the canvas in real text follows along: the cards' bubble, and the words on the magazine while it is shut
export const homeWords = () => {
  const said = playing.cards !== undefined;
  if (said == shout.hidden) {
    shout.hidden = !said;
    shout.replaceChildren();
    if (said) shout.append(el('span', '', 'bullshit!'), tail());
  }
};
// the pull screen starts with the magazine shut and no leaves in the air
export const tidyUp = () => {
  issue.open = false;
  issue.k = 0;
  rollProps.mags.setAttribute('aria-expanded', false);
  leaves = [];
};
