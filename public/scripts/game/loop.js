// Starts the game and keeps it moving.

import { LOOP, now, setClock } from '../art/clock.js';
import { artReady } from '../art/pictures.js';
import { ACT, playing } from '../art/taps.js';
import { flyOn, paintMinis, sky } from './birds.js';
import { onSync, sync } from './collection.js';
import { drawBook } from './dictionary.js';
import { drawScene } from './draw-scene.js';
import { $, calm } from './helpers.js';
import { layout } from './layout.js';
import { advance, big, TICK } from './machine.js';
import { playRoll } from './scenery.js';
import { show } from './screens.js';
import { rows } from './sizes.js';
import { state } from './state.js';
import './pressing.js';
import './pulling.js';

let last = 0, owed = 0;
const paint = () => {
  if (!$('book').open) { drawScene(); if (state.screen == 'moods') paintMinis(); }
};
// the next frame is asked for first, so one bad drawing can never stop the page
const tick = (ms) => {
  requestAnimationFrame(tick);
  if (ms - last >= 33) {
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    for (const k in playing) if ((playing[k] += dt) > ACT[k].ends) delete playing[k];
    if (big.state != 'open') {
      if (state.screen == 'roll') playRoll(dt);
      if (!calm) { setClock((now + dt) % (LOOP * 60)); if (state.screen == 'moods' && sky && rows) flyOn(dt); }
      for (owed += dt; owed >= TICK; owed -= TICK) if (state.screen == 'roll') advance(big);
      paint();
    }
  }
};
onSync((who) => {
  if ($('book').open) drawBook();
  if ($('testing').hidden !== (who !== 'test')) { $('testing').hidden = who !== 'test'; layout(); }
});
setClock(3);
// nothing shows until the pictures are here, so the first screen comes up whole
artReady.then(() => {
  const redraw = () => { layout(); drawScene(); };
  show('home');
  try { history.replaceState({ screen: 'home' }, ''); } catch {}
  drawScene();
  addEventListener('resize', redraw);
  document.fonts.ready.then(redraw);
  requestAnimationFrame(tick);
  sync();
});
