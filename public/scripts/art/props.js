// Things that show up in more than one scene.

import { blink, now, step, wave } from './clock.js';
import { ART } from './pictures.js';
import { grid, K, keep } from './shapes.js';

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
export const fern = (p, x, y, shake = 0) => {
  [[-13, -12], [-9, -22], [-3, -27], [4, -26], [10, -20], [13, -10]].forEach(([dx, dy], i) => {
    for (const [o, c] of [[1, '#1f5c33'], [0, i % 2 ? '#58b368' : '#3c944e']])
      for (let k = 0; k <= 1; k += 0.04) {
        const X = x + dx * k + 2.4 * k * k * (wave(4, i * 0.05) + shake), Y = y + dy * Math.sin(k * 1.9) + k * k * 8;
        p.r(Math.round(X) - 1, Math.round(Y) + o, 3, 1, c);
        if (Math.round(k * 25) % 3 == 0) p.r(Math.round(X) - 3, Math.round(Y) + 1 + o, 7, 1, c);
      }
  });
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
// Stack of magazines, with the how-to issue on top. open goes from 0, shut, to 1, its cover all the way over
export const mags = (p, open = 0) => {
  const cover = ART['small-cover'][0];
  p.img(ART['small-magazines'][0], 1, 169);
  if (open <= 0) return p.img(cover, 3, 143);
  // the first page, then the cover swinging over to the left
  p.img(ART['small-page'][0], 3, 143);
  const c = Math.cos(open * 2.55), s = Math.sin(open * 2.55), n = Math.max(1, Math.round(Math.abs(c) * 20));
  for (let j = 0; j <= n; j++) {
    const at = 3 + (c > 0 ? j : -j), y = 143 - Math.round((j / n) * s * 4);
    const strip = Math.round((j / n) * 20);
    if (c > 0) p.img(keep('issue' + strip, () => grid(1, 27, (q) => q.g.drawImage(cover, -strip, 0))), at, y);
    else {
      p.r(at, y, 1, 27, K);
      if (j && j < n) p.r(at, y + 1, 1, 25, '#f1e6cc');
      if (j > 2 && j < n - 2) for (const o of [6, 10, 14, 18]) p.r(at, y + o, 1, 1, '#b9ab8a');
    }
  }
};
// Chinese Crested puppy: big ears with long wisps, a white crest, bare pink-grey body, tufted feet and tail
// t: seconds since it was petted. It wags fast, hops a little and shuts its eyes, happy
export const crested = (p, x, y, t, shut) => {
  const glad = t !== undefined, up = glad ? Math.floor(t * 12) % 2 : step(0.8, 2);
  if (glad) y -= Math.abs(Math.round(Math.sin(t * 13)));
  // poses: eyes open, eyes shut, happy, each with its tail down and up
  p.img(ART.puppy[(glad ? 4 : shut ? 2 : 0) + up], x, y);
};
