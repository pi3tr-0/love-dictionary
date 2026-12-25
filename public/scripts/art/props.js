// Things that show up in more than one scene.

import { blink, now, step, wave } from './clock.js';
import { ART } from './pictures.js';
import { K } from './shapes.js';

export const gem = (p, x, y, c, l, d) =>
  p.map(x, y, [
    '...KKKKKKK...',
    '..KLLCCCCDK..',
    '.KLLCCCCCDDK.',
    'KKKKKKKKKKKKK',
    'KLCCKCCCKCDDK',
    '.KLCCKCKCDDK.',
    '..KLCCKCDDK..',
    '...KLCCDDK...',
    '....KLCDK....',
    '.....KDK.....',
    '......K......',
  ], { K, C: c, L: l, D: d });
// The fronds of a plant, each from x, y out to a tip. They sway a little all the time, and more with shake.
// fine is how many steps a frond takes, and leaf(X, Y, n, k, c) draws the leaves at step n
export const fronds = (p, x, y, tips, { fine, bend, drop, shake }, leaf) =>
  tips.forEach(([dx, dy], i) => {
    for (const [o, c] of [[1, '#1f5c33'], [0, i % 2 ? '#58b368' : '#3c944e']])
      for (let k = 0; k <= 1; k += 1 / fine) {
        const X = Math.round(x + dx * k + bend * k * k * (wave(4, i * 0.05) + shake)), Y = Math.round(y + dy * Math.sin(k * 1.9) + k * k * drop);
        p.r(X - 1, Y + o, 3, 1, c);
        leaf(X, Y + 1 + o, Math.round(k * fine), k, c);
      }
  });
export const fern = (p, x, y, shake) => {
  const tips = [[-13, -12], [-9, -22], [-3, -27], [4, -26], [10, -20], [13, -10]];
  fronds(p, x, y, tips, { fine: 25, bend: 2.4, drop: 8, shake }, (X, Y, n, k, c) => { if (n % 3 == 0) p.r(X - 3, Y, 7, 1, c); });
  p.box(x - 8, y, 17, 5, '#e0894f');
  p.box(x - 6, y + 4, 13, 12, '#c96f3b');
  p.r(x + 3, y + 5, 3, 10, '#96491f');
};
// A guy on a motorcycle chases the taxi across the bridge, over and over
export const chase = (p, span = 160) => {
  const x0 = Math.round(now * 30) % span, gap = 22 + Math.round(4 * wave(8 / 3)), spin = step(0.4, 2);
  for (const o of [-span, 0, span]) {
    const x = x0 + o, b = x - gap;
    p.img(ART['small-taxi'][spin], x, 85);
    // wheels turn, and now and then he blinks
    p.img(ART['small-biker'][spin + (blink(0.2) ? 2 : 0)], b, 75 - (step(0.8, 4) == 1));
    if (spin) p.r(b - 3, 90, 2, 1, '#e9eef5');
    else p.r(b - 5, 88, 2, 2, '#e9eef5');
  }
};
// the big "10" on the magazine's cover
export const TEN = ['.##..###.', '###..#.#.', '.##..#.#.', '.##..#.#.', '.##..#.#.', '####.###.'];
// The "10" magazine's cover swinging over to the left, up to its first page. open goes from 0, shut, to 1, all the way over.
// x, y, w and h are where the cover lies and lift how far it comes up. col(u, at, up) draws the cover's column u,
// and inside(at, up, j, n) draws the back of it, j columns from the fold
export const swing = (p, open, page, [x, y, w, h], lift, col, inside) => {
  p.img(page, x, y);
  const a = open * 2.55, c = Math.cos(a), s = Math.sin(a), n = Math.max(1, Math.round(Math.abs(c) * w));
  for (let j = 0; j <= n; j++) {
    const d = j / n, at = x + (c > 0 ? j : -j), up = y - Math.round(d * s * lift);
    if (c > 0) { col(Math.round(d * w), at, up); continue; }
    p.r(at, up, 1, h, K);
    if (j && j < n) inside(at, up, j, n);
  }
};
// a small stack of magazines with the "10" one on top
export const mags = (p, open) => {
  const cover = ART['small-cover'][0];
  p.img(ART['small-magazines'][0], 1, 169);
  if (open <= 0) return p.img(cover, 3, 143);
  swing(p, open, ART['small-page'][0], [3, 143, 20, 27], 4, (u, at, up) => p.cut(cover, u, 0, 1, 27, at, up), (at, up, j, n) => {
    p.r(at, up + 1, 1, 25, '#f1e6cc');
    if (j > 2 && j < n - 2) for (const o of [6, 10, 14, 18]) p.r(at, up + o, 1, 1, '#b9ab8a');
  });
};
// Chinese Crested puppy: big ears with long wisps, a white crest, bare pink-grey body, tufted feet and tail
// t: seconds since it was petted. It wags fast, hops a little and shuts its eyes, happy
export const crested = (p, x, y, t, shut) => {
  const glad = t !== undefined, up = glad ? Math.floor(t * 12) % 2 : step(0.8, 2);
  if (glad) y -= Math.abs(Math.round(Math.sin(t * 13)));
  // poses: eyes open, eyes shut, happy, each with its tail down and up
  p.img(ART.puppy[(glad ? 4 : shut ? 2 : 0) + up], x, y);
};
