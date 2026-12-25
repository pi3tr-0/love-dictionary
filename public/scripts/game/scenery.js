// The things in the scenes she can tap: the table on the home screen, and the plant, magazine and dog beside the machine.

import { clearLeaves, moveLeaves, shed } from '../art/leaves.js';
import { tail } from '../art/sprites.js';
import { chain } from '../art/table.js';
import { ACT, issue, playing } from '../art/taps.js';
import { $, calm, el } from './helpers.js';
import { H, h, lift, mx, rollSpots, w } from './sizes.js';

// where the invisible buttons over the things on the table go. Where two overlap, the later one gets the tap
export const propBox = {
  fern: () => (H.dog ? [H.fern - 24, H.b - 40, 48, 74] : [0, 0, 0, 0]),
  mags: () => (H.mags ? [H.mags, H.magsY - 74, 46, 75] : [0, 0, 0, 0]),
  pad: () => (H.dog ? [H.pad + 3, H.padY + 1, 36, 38] : [0, 0, 0, 0]),
  ball: () => [H.ball - 20, H.ballY - 38, 42, 41],
  cheers: () => [H.cup - 2, H.b + H.set - 39, 43, 43],
  tickets: () => (H.tix ? [H.tix, H.tixY, 40, 25] : [0, 0, 0, 0]),
  cards: () => (H.dog ? [H.cards, H.cardsY, 45, 27] : [0, 0, 0, 0]),
  dog: () => (H.dog ? [H.dog, H.b - 43, 46, 60] : [0, 0, 0, 0]),
  diamond: () => { const [a, b] = chain(H, w); return [H.neck - a - 3, H.neckY - b - 3, 2 * a + 8, 2 * b + 25]; },
};
export const playScene = (dt) => {
  issue.k = calm ? +issue.open : Math.min(1, Math.max(0, issue.k + (issue.open ? dt : -dt) / 0.5));
  moveLeaves(dt);
};
// An invisible button over something drawn in the scene. The magazine opens on one tap and closes on the next, a plant
// drops its leaves, and the rest plays its little animation. With reduced motion no leaves fall, and only the necklace
// and the cards on the shared table still play
const prop = (on, k, leaves, cls = '') => {
  const b = el('button', 'prop' + cls);
  b.type = 'button';
  b.setAttribute('aria-label', NAMES[k]);
  if (k == 'mags') b.setAttribute('aria-expanded', false);
  b.onclick = () => {
    if (k == 'mags') {
      issue.open = !issue.open;
      b.setAttribute('aria-expanded', issue.open);
      return;
    }
    if ((calm && cls && !['diamond', 'cards'].includes(k)) || playing[k] < ACT[k].again) return;
    playing[k] = 0;
    if (k == 'fern' && !calm) shed(...leaves());
  };
  $(on).append(b);
  return b;
};
const NAMES = {
  fern: 'plant', mags: 'magazine', pad: 'notepad and pen', ball: 'basketball', cheers: 'coke and diet coke', tickets: 'game tickets',
  cards: 'playing cards', dog: 'dog', pup: 'dog', diamond: 'diamond necklace',
};
const buttons = (on, box, leaves, cls) => Object.fromEntries(Object.keys(box).map((k) => [k, prop(on, k, leaves, cls)]));
// the home screen and the machine share one table, so its buttons are the same on both
const tableButtons = (on) => buttons(on, propBox, () => [[H.fern - 26, 54], [H.b - 20, 18], [H.b + 34, 14], true], ' thing');
export const props = { home: tableButtons('home'), roll: tableButtons('roll') };
// phones and tablets have a smaller table on the pull screen, with a plant, a magazine and a small dog
export const rollBox = {
  fern: () => {
    const x = rollSpots().fern, a = Math.max(x - 15, mx + 74);
    return [a, h - lift - 66, x + 16 - a, 48];
  },
  mags: () => [rollSpots().mags + 1, h - lift - 45, 28, 43],
  pup: () => [rollSpots().dog + 89, h - lift - 33, 22, 25],
};
export const rollProps = buttons('roll', rollBox, () => [[rollSpots().fern - 13, 26], [h - lift - 54, 12], [h - lift - 21, 9]]);
export const shout = el('p', 'shout');
shout.setAttribute('role', 'status');
shout.hidden = true;
$('app').append(shout);
// what the cards say is real text, so it follows along
export const cardWords = () => {
  const said = playing.cards !== undefined;
  if (said == shout.hidden) {
    shout.hidden = !said;
    shout.replaceChildren();
    if (said) shout.append(el('span', '', 'bullshit!'), tail());
  }
};
// every screen starts with its magazine shut, nothing moving and no leaves in the air
export const tidyUp = () => {
  issue.open = false;
  issue.k = 0;
  for (const b of [props.home.mags, props.roll.mags, rollProps.mags]) b.setAttribute('aria-expanded', false);
  for (const k in playing) delete playing[k];
  clearLeaves();
};
