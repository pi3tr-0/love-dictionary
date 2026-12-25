// Draws whichever screen is showing onto the big canvas.

import { bigBridge, braces, gulls, table, train } from '../art/bridge-scene.js';
import { blink, now } from '../art/clock.js';
import { homeScene } from '../art/home-scene.js';
import { chase, crested, fern, gem, mags } from '../art/props.js';
import { grid, keep, shift } from '../art/shapes.js';
import { drawMachine, PALE } from '../art/slot-machine.js';
import { sunsetRoad } from '../art/sunset-scene.js';
import { ACT, ease, playing } from '../art/taps.js';
import { $, calm } from './helpers.js';
import { big, DOME, sparks } from './machine.js';
import { dropLeaves, homeWords, issue } from './scenery.js';
import { h, H, lift, mx, R, rollSpots, w } from './sizes.js';
import { state } from './state.js';

// a canvas to draw a whole scene on, kept until the window changes size
const sheet = (key) =>
  keep(key, () => {
    let q;
    const c = grid(w, h, (p) => { q = p; });
    c.p = q;
    return c;
  });
export const drawScene = () => {
  if (state.screen != 'roll') {
    const c = sheet('phome' + w + ',' + h);
    if (state.screen == 'home') { homeWords(); homeScene(c.p, w, h, H); } else sunsetRoad(c.p, w, h, R);
    $('scene').getContext('2d').drawImage(c, 0, 0);
    return;
  }
  const cv = $('scene'), f = h - lift, b = f - 46, low = f - 186, key = [w, h, lift].join();
  const p0 = sheet('p' + key),
    p = p0.p;
  p.r(0, 0, w, h, '#8fd0f2'); p.r(0, b - 88, w, 44, '#b4e1f7'); p.r(0, b - 54, w, 40, '#d6effa');
  const d = Math.round(now * 4.125);
  for (let i = 0; i * 66 < w + 66; i++)
    for (const [a, y, f] of [[8, 0.12, 1], [41, 0.27, 1], [22, 0.44, 0]]) {
      const x = ((i * 66 + a + d) % (Math.ceil((w + 66) / 66) * 66)) - 30, Y = Math.round(20 + (b - 110) * y);
      if ((f || i % 2) && (i * 5 + a) % 7 < 5) { p.r(x, Y, 22, 5, '#fff'); p.r(x + 5, Y - 3, 11, 3, '#fff'); }
    }
  p.g.drawImage(
    keep('b' + key, () => grid(w, h, (q) => bigBridge(q, w, b, Math.max(26, Math.min(b - 107, b - 52 - Math.round(h * 0.38)))))),
    0,
    0,
  );
  train(p, w, b, keep('b' + key + 'x', () => grid(w, 10, (q) => braces(q, w))));
  gulls(p, w, b);
  chase(shift(p, 0, b - 145), Math.max(160, w + 40));
  table(p, w, h, b);
  const m = big, y = f - 116;
  p.r(mx - 2, f - 9, 66, 3, 'rgba(20,10,25,.35)');
  drawMachine(p.g, mx, y, PALE, {
    dome: DOME,
    base: 24,
    lever: m.lever,
    reels: m.reels,
    balls: m.balls,
    drop: m.drop,
    hot: m.hot,
    t: m.tick,
    lit: m.hot ? 'win' : Math.floor(now * 22.5),
  });
  gem(p, mx + 24, y - 11, '#ffd93b', '#fff7c2', '#e0a800');
  const spot = rollSpots(), rustle = playing.fern;
  fern(p, spot.fern, f - 36, rustle === undefined ? 0 : 1.2 * Math.sin(rustle * 28) * (1 - rustle / ACT.fern.ends));
  // near the edge of a small screen the stack moves over as it opens, so its cover has somewhere to go
  const wide = ease(issue.k);
  mags(shift(p, spot.mags + Math.round(wide * Math.max(0, 15 - spot.mags)), low), wide);
  dropLeaves(p);
  const dog = shift(p, spot.dog, low);
  crested(dog, 90, 155, calm && playing.pup !== undefined ? 0 : playing.pup, blink(0.45));
  m.ox = mx;
  sparks(shift(p, 0, low), m);
  cv.getContext('2d').drawImage(p0, 0, 0);
};
