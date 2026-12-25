// Tapping the machine: the first tap pulls the lever, and the next one opens the capsule.

import { ART } from '../art/pictures.js';
import { drawScene } from './draw-scene.js';
import { $, TIERS } from './helpers.js';
import { big, isNew, prize, pull } from './machine.js';
import { showNote } from './note-card.js';
import { lock } from './screens.js';

const start = () => {
  if (['rolling', 'open'].includes(big.state)) return;
  if (big.state == 'ready') return opened();
  pull(big);
  lock();
  $('live').textContent = 'Rolling';
};
$('lever').onclick = $('stick').onclick = start;
big.landed = () => {
  $('live').textContent = 'A capsule is waiting. Tap the machine to open it.';
  lock();
};
const opened = () => {
  big.state = 'open';
  // the opened capsule stays in the tray until the next pull. Its poses are blue, red and gold
  big.drop = { art: ART['open-capsule'][TIERS.indexOf(prize.tier)], y: 5 };
  drawScene();
  $('live').textContent = 'You got a note.';
  lock();
  showNote(prize, isNew ? 'new in your love dictionary' : 'already in your love dictionary', {
    again: start,
    done() {
      big.state = 'done';
      big.hot = null;
      lock();
    },
  });
};
