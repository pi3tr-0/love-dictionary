// Going from screen to screen.

import { MACHINES } from '../../notes.js';
import { grid, K } from '../art/shapes.js';
import { leaveSeats, minis } from './birds.js';
import { $ } from './helpers.js';
import { layout } from './layout.js';
import { big, restReels } from './machine.js';
import { tidyUp } from './scenery.js';
import { state } from './state.js';

// a waiting capsule can only be opened: the dictionary would give its note away
export const lock = () => {
  const busy = ['rolling', 'open'].includes(big.state), ready = big.state == 'ready';
  $('lever').disabled = busy;
  $('lever').setAttribute('aria-label', ready ? 'Open the capsule' : 'Pull the lever');
  for (const b of [$('toBook'), ...document.querySelectorAll('.xt')]) b.disabled = busy || ready;
};
export function show(s) {
  big.state = 'idle';
  big.lever = 0;
  big.bits = [];
  big.drop = big.hot = null;
  if (s == 'moods') leaveSeats();
  if (s == 'roll') {
    restReels();
    tidyUp();
  }
  state.screen = s;
  document.body.dataset.screen = s;
  for (const k of ['home', 'moods', 'roll']) $(k).hidden = k != s;
  $('back').hidden = s == 'home';
  $('bar').classList.toggle('low', s == 'home');
  layout();
  lock();
}
function go(s) { try { history.pushState({ screen: s, mood: state.mood.id }, ''); } catch {} show(s); }
addEventListener('popstate', (e) => {
  document.querySelector('.veil')?.remove();
  $('book').close();
  state.mood = MACHINES.find((m) => m.id == e.state?.mood) || state.mood;
  show(e.state?.screen || 'home');
});
$('back').onclick = () => go(state.screen == 'roll' ? 'moods' : 'home');
$('start').onclick = () => go('moods');
minis.forEach(({ cv, i }) => {
  cv.parentNode.onclick = () => {
    state.mood = MACHINES[i];
    go('roll');
  };
});
$('start').prepend(grid(9, 11, (p) => {
  for (let i = 0; i < 6; i++) p.r((i * 1.6) | 0, i, 2, 11 - 2 * i, K);
}));
