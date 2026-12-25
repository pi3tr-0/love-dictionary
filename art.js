// Every scene of the How to Lose a Guy look. The people, animals and things are pictures in the pictures folder.
// What has to fit the window (sky, sea, bridge, street, table) or bends smoothly (leaves) is drawn here in code.
// sprites.js holds the machine and icons.
// "now" is the clock in seconds that all the movement follows; game.js moves it on.

// ---------- Pictures ----------
// Each name is a file in pictures/, and the number is how many poses it holds, side by side and equally wide.
// To add one, save the file there and add its name here. ART.dog[1] is then the dog's second pose.
const POSES = {
  // home screen
  couple: 1, 'her-face': 2, 'his-face': 4, taxi: 1, 'plant-pot': 1, basketball: 1, coke: 1, 'diet-coke': 1, magazines: 1,
  'magazine-page': 1, 'ticket-orange': 15, 'ticket-white': 12, cards: 1, notepad: 1, dog: 3, 'dog-tail': 9,
  // sunset road
  motorcycle: 4, bird: 8,
  // pull screen
  puppy: 6, 'small-taxi': 2, 'small-biker': 4, 'small-magazines': 1, 'small-cover': 1, 'small-page': 1, gull: 3, train: 1,
  'open-capsule': 3,
};
const ART = {};
const loadPicture = (name, tries = 3) =>
  new Promise((done) => {
    const im = new Image();
    im.onload = () => done(im);
    // a picture that won't load is tried again, then left out, so the rest of the site still works
    im.onerror = () => (tries > 1 ? setTimeout(() => done(loadPicture(name, tries - 1)), 400) : done(null));
    im.src = `pictures/${name}.png`;
  });
const poses = (im, n) =>
  Array.from({ length: n }, (_, i) => (im ? grid(im.width / n, im.height, (p) => p.img(im, (-i * im.width) / n, 0)) : grid(1, 1, () => {})));
for (const name in POSES) ART[name] = poses(null, POSES[name]);
// the first screen waits for this, but never longer than eight seconds
const artReady = Promise.race([
  Promise.all(Object.entries(POSES).map(async ([name, n]) => { ART[name] = poses(await loadPicture(name), n); })),
  new Promise((done) => setTimeout(done, 8000)),
]);

// ---------- Clock, drawing helpers and the bridge ----------
// Animation clock in seconds. Every movement repeats within LOOP, so the scenes loop without a jump
let now = 0;
const LOOP = 16;
const wave = (period, phase = 0) => Math.sin((now / period + phase) * 2 * Math.PI);
const step = (period, n, phase = 0) => Math.floor(((((now / period + phase) % 1) + 1) % 1) * n + 1e-6) % n;
const kept = {};
const keep = (key, make) => (kept[key] ??= make());
// mouth flap for someone talking: open or shut, uneven like speech
const talk = (seed = 0) => '1011010110010110'[(step(2, 16) + seed * 5) % 16] == '1';
// a double blink, then a single one, every few seconds
const blink = (phase = 0) => [0, 2, 16].includes(step(16 / 3, 32, phase));
const K = INK;
const line = (p, x0, y0, x1, y1, c) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) p.r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, c);
};
const disc = (p, cx, cy, R, c) => {
  for (let y = -R; y <= R; y++) {
    const w = Math.floor(Math.sqrt(R * R - y * y + R * 0.6));
    p.r(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};
const gem = (p, x, y, c, l, d) =>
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
const fern = (p, x, y, shake = 0) => {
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
const chase = (p, span = 160) => {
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
const TEN = ['.##..###.', '###..#.#.', '.##..#.#.', '.##..#.#.', '.##..#.#.', '####.###.'];
// Stack of magazines, with the how-to issue on top. open goes from 0, shut, to 1, its cover all the way over
const mags = (p, open = 0) => {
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
const crested = (p, x, y, t, shut) => {
  const glad = t !== undefined, up = glad ? Math.floor(t * 12) % 2 : step(0.8, 2);
  if (glad) y -= Math.abs(Math.round(Math.sin(t * 13)));
  // poses: eyes open, eyes shut, happy, each with its tail down and up
  p.img(ART.puppy[(glad ? 4 : shut ? 2 : 0) + up], x, y);
};

// ---------- The home screen ----------
// The home screen for How to Lose a Guy: the evening he picks her up, seen from behind a table
// with her open magazine on it. Works at any size; b is the top edge of the table.
const poly = (p, c, ...pts) => {
  const n = pts.length / 2, ys = pts.filter((_, i) => i % 2);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [];
    for (let i = 0; i < n; i++) {
      const x1 = pts[2 * i], y1 = pts[2 * i + 1], j = (i + 1) % n, x2 = pts[2 * j], y2 = pts[2 * j + 1], Y = y + 0.5;
      if (y1 <= Y != y2 <= Y) xs.push(x1 + ((Y - y1) * (x2 - x1)) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), z = Math.round(xs[i + 1]);
      if (z > a) p.r(a, y, z - a, 1, c);
    }
  }
};
// draws a part, then puts a one pixel ink line around it
const part = (w, h, draw, ink = K) => {
  const c = grid(w, h, draw),
    a = c.getContext('2d').getImageData(0, 0, w, h).data,
    on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  return grid(w, h, (p) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.r(x, y, 1, 1, ink);
    p.g.drawImage(c, 0, 0);
  });
};
// ---- Ben and Andie arm in arm, looking at each other ----
const pair = (p, x, y) => {
  const talking = step(8, 4) < 2 && talk(1);
  p.img(ART.couple[0], x, y);
  p.img(ART['her-face'][blink(0.62) ? 1 : 0], x + 82, y + 34);
  // his poses: quiet, talking, then the same two with his eyes shut
  p.img(ART['his-face'][(blink(0.15) ? 2 : 0) + (talking ? 1 : 0)], x + 48, y + 17);
};
// the street, drawn the other way round and flipped when used: her building up to cx with
// the lit door at d, then trees and far buildings
const street = (p, w, b, cx, d, gap) => {
  const g = p.g;
  p.r(0, 0, w, b, '#2c3a78'); p.r(0, b - 120, w, 120, '#3a4a8c'); p.r(0, b - 70, w, 70, '#55619f');
  for (let i = 0; i < w / 6; i++) {
    const rnd = (k) => {
        const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
        return v - Math.floor(v);
      },
      x = Math.floor(rnd(1) * w),
      y = Math.floor(rnd(2) * Math.max(20, b - 90));
    p.r(x, y, 1, 1, i % 3 ? '#aebbf0' : '#fff');
  }
  // far buildings with lit windows, then trees
  for (let i = 0, x = cx; x < w; i++, x += 22) {
    const t = 70 + ((i * 37) % 50);
    p.r(x, b - t - 20, 22, t + 20, i % 2 ? '#2a3468' : '#232c5c');
    for (let y = b - t - 14; y < b - 34; y += 8) for (let k = x + 3; k < x + 19; k += 6) if ((k * 7 + y * 3) % 5 < 2) p.r(k, y, 2, 3, '#f5cf7a');
  }
  for (let i = 0, x = cx + 4; x < w + 14; i++, x += 19) {
    const y = b - 58 - ((i * 13) % 22);
    for (const [dx, dy, r, c] of [[0, 4, 17, '#142a30'], [-3, 0, 14, '#1c4038'], [-6, -4, 8, '#2a5a48'], [6, 3, 6, '#245042']])
      disc(p, x + dx, y + dy, r, c);
  }
  p.r(cx, b - 34, w, 34, '#1c4038');
  for (let i = 0; i < (w - cx) / 5; i++) p.r(cx + i * 5 + (i % 3), b - 34 - ((i * 7) % 4), 4, 3, '#2a5a48');
  p.r(cx, b - 10, w, 10, '#4a4f74');
  p.r(cx, b - 10, w, 1, '#7c82a8');
  // her building: warm stone, mouldings, wall lamps and an open door
  const e = cx - 1;
  p.r(0, 0, e, b, '#c99a68');
  p.r(0, 0, e, b - 128, '#b98a5a');
  for (let y = b - 128; y > -12; y -= 12) {
    p.r(0, y, e, 1, '#a87a4c');
    for (let x = ((y / 12) & 1) * 12; x < e; x += 24) p.r(x, y, 1, 12, '#a87a4c');
  }
  for (let y = b - 128; y < b; y += 12) {
    p.r(0, y, e, 1, '#a87a4c');
    for (let x = ((y / 12) & 1) * 12; x < e; x += 24) p.r(x, y, 1, 12, '#a87a4c');
  }
  for (const [y, h, c] of [[b - 134, 3, '#8a6038'], [b - 131, 6, '#efcf9a'], [b - 125, 2, '#d9b076'], [b - 123, 1, '#8a6038']])
    p.r(0, y, e, h, c);
  for (let x = 2; x < e; x += 8) p.r(x, b - 129, 4, 2, '#d9b076');
  if (b > 190)
    for (let x = gap - 43 + 52 * Math.floor((e - 38 - gap + 43) / 52); x > -34; x -= 52) {
      p.box(x, b - 196, 34, 46, '#8a6038');
      p.r(x + 3, b - 193, 28, 40, '#6d5a78');
      p.r(x + 3, b - 193, 28, 40, x % 3 ? '#ffdc8c' : '#6d5a78');
      p.r(x + 16, b - 193, 2, 40, '#8a6038');
      p.r(x + 3, b - 174, 28, 2, '#8a6038');
      p.box(x - 3, b - 150, 40, 6, '#efcf9a');
    }
  p.r(d - 7, b - 118, 66, 118, '#efd3a0'); p.r(d - 7, b - 118, 66, 2, '#fff0c8');
  p.r(d - 7, b - 118, 2, 118, '#fff0c8'); p.r(d, b - 111, 52, 111, K); p.r(d + 1, b - 110, 50, 110, '#ffe2a0');
  p.r(d + 1, b - 110, 50, 30, '#fff0c4'); p.r(d + 6, b - 92, 16, 92, '#f5c878');
  p.r(d + 30, b - 92, 16, 92, '#f5c878');

  for (let k = 1; d - 7 - k * 52 > -52; k++) {
    const x = d - 7 - k * 52 + 8;
    p.box(x, b - 106, 34, 56, '#8a6038');
    p.r(x + 3, b - 103, 28, 50, '#ffdc8c'); p.r(x + 3, b - 103, 28, 14, '#fff0c4');
    p.r(x + 16, b - 103, 2, 50, '#8a6038'); p.r(x + 3, b - 80, 28, 2, '#8a6038');
    p.r(x + 4, b - 102, 7, 48, '#e08a72'); p.r(x + 23, b - 102, 7, 48, '#e08a72');
    p.box(x - 3, b - 50, 40, 6, '#efcf9a');
    for (let i = 0; i < 8; i++) {
      p.r(x - 1 + i * 5, b - 57 + (i % 2) * 2, 4, 6, '#3c7a4c');
      p.r(x + i * 5, b - 58 + (i % 3), 2, 2, i % 2 ? '#ff8fb4' : '#fff');
    }
  }
  p.r(e - 5, 0, 6, b, K); p.r(e - 4, 0, 3, b, '#3a2a34'); p.r(e - 4, 0, 1, b, '#6a4c50');
};
// ---- things on the table that play when tapped ----
// seconds since each was tapped; site.js counts them up and forgets them when they are over
const playing = {};
const ACT = {
  ball: { ends: 1.75, again: 0.66 },
  cheers: { ends: 1.25, again: 1.25 },
  tickets: { ends: 1.35, again: 1.35 },
  mags: { ends: 2.1, again: 2.1 },
  cards: { ends: 2.4, again: 0.3 },
  dog: { ends: 2.4, again: 0.5 },
  diamond: { ends: 1.3, again: 0.3 },
  // on the pull screen
  pup: { ends: 2.4, again: 0.5 },
  fern: { ends: 0.9, again: 0.2 },
};
// how high a thing is after hops of [seconds, height], and whether it is just touching down
const hops = (t, list) => {
  if (t === undefined) return { up: 0 };
  for (const [s, high] of list) {
    if (t < s) {
      const k = t / s;
      return { up: Math.round(high * 4 * k * (1 - k)), land: (k < 0.06 || k > 0.94) && high > 5 };
    }
    t -= s;
  }
  return { up: 0 };
};
// a sprite in the air: its shadow stays on the table and shrinks, and it squashes a little as it lands
const airborne = (p, c, x, y, { up, land }) => {
  if (land) p.g.drawImage(c, x - 1, y + 3, c.width + 2, c.height - 3);
  else p.g.drawImage(c, x, y - up);
};
const shade = (p, x, y, w, up) => {
  const s = Math.min(w >> 2, up >> 2);
  p.r(x + s, y, w - 2 * s, 2, 'rgba(20,10,25,.35)');
};
// eased steps between [seconds, ...values]
const ease = (k) => k * k * (3 - 2 * k);
const tween = (t, keys) => {
  if (t === undefined) return keys[0].slice(1);
  let i = keys.findIndex((k) => k[0] > t);
  if (i < 0) return keys.at(-1).slice(1);
  const a = keys[i - 1], b = keys[i], k = ease((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
};
const glint = (p, x, y, l, c) => {
  if (l < 0) return;
  p.r(x - l, y, 2 * l + 1, 1, c);
  p.r(x, y - l, 1, 2 * l + 1, c);
  if (l > 2) { p.r(x - 1, y - 1, 3, 3, c); }
  p.r(x, y, 1, 1, '#fff');
};
// a cup tipped to one side: each row of pixels moves over a little more than the one below
const tipped = (diet, by) =>
  keep('cup' + diet + ',' + by, () =>
    grid(40, 40, (q) => {
      for (let i = 0; i < 40; i++)
        q.g.drawImage(ART[diet ? 'diet-coke' : 'coke'][0], 0, i, 24, 1, 8 + Math.round(((39 - (i > 16 && i < 32 ? 24 : i)) / 39) * by), i, 24, 1);
    }),
  );
// coke and diet coke. Tapped, they lift, swing together twice and clink
const cokes = (p, x, y, w) => {
  const t = playing.cheers,
    [apart, up, lean] = tween(t, [
      [0, 0, 0, 0], [0.24, 11, 15, -2], [0.4, 3, 19, 3], [0.47, 3, 19, 3], [0.62, 9, 17, -1], [0.76, 3, 19, 3], [0.83, 3, 19, 3],
      [1.2, 0, 0, 0],
    ]),
    a = Math.round(apart),
    h = Math.round(up),
    l = Math.round(lean),
    s = Math.max(0, x + 43 + a - w) * (a > 0);
  for (const [diet, X, Y, L] of [[false, x - a - s, y, l], [true, x + 21 + a - s, y + 2, -l]]) {
    shade(p, X - 1, Y, 20, h);
    p.g.drawImage(tipped(diet, L), X - 11, Y - 39 - h);
  }
  if (t === undefined) return;
  const X = x + 20 - s, Y = y - 46;
  for (const at of [0.4, 0.76]) {
    const k = (t - at) / 0.34;
    if (k < 0 || k > 1) continue;
    const d = Math.round(5 + k * 7);
    if (k < 0.6)
      for (const [i, j] of [[-1, -1], [0, -1.3], [1, -1]])
        line(p, Math.round(X + i * d * 0.7), Math.round(Y + j * d * 0.7), Math.round(X + i * d * 1.1), Math.round(Y + j * d * 1.1), '#fff6cf');
    for (const [i, j] of [[-13, 15], [-6, 21], [7, 20], [14, 13]])
      p.r(Math.round(X + i * k * 1.2), Math.round(Y - j * k * 1.6 + 26 * k * k), 2, 2, '#7a3b1e');
  }
};
// x is the middle, y is where it touches the table
const ball = (p, x, y) => {
  const hop = hops(playing.ball, [[0.64, 52], [0.48, 28], [0.34, 13], [0.2, 4]]);
  shade(p, x - 14, y, 30, hop.up);
  airborne(p, ART.basketball[0], x - 20, y - 38, hop);
};
// the love fern, y is the rim of the pot
const bigFern = (p, x, y) => {
  const f = [[-27, -14], [-23, -30], [-15, -42], [-5, -48], [7, -47], [17, -39], [25, -27], [28, -11]];
  p.r(x - 14, y + 27, 32, 2, 'rgba(20,10,25,.35)');
  f.forEach(([dx, dy], i) => {
    for (const [o, c] of [[1, '#1f5c33'], [0, i % 2 ? '#58b368' : '#3c944e']])
      for (let k = 0; k <= 1; k += 0.02) {
        const X = Math.round(x + dx * k + 3 * k * k * wave(4, i * 0.05)), Y = Math.round(y + dy * Math.sin(k * 1.9) + k * k * 14);
        p.r(X - 1, Y + o, 3, 1, c);
        const n = Math.round(k * 50);
        if (n % 4 == 0 && k > 0.1) {
          const q = Math.round(6 - Math.abs(k - 0.45) * 7);
          p.r(X - q, Y + 1 + o, 2 * q + 1, 1, c);
          p.r(X - q + 1, Y + 2 + o, 2 * q - 1, 1, c);
        }
      }
  });
  p.img(ART['plant-pot'][0], x - 17, y - 3);
};
// the yellow diamond necklace: little diamond flowers all the way round, a cluster, then a big square stone hung by its corner
const necklace = (p, x, y, rx, ry) => {
  const N = rx > 20 ? 18 : 14;
  p.g.drawImage(
    keep('neck' + rx + ',' + ry, () =>
      part(rx * 2 + 9, ry * 2 + 30, (q) => {
        const X = rx + 4, Y = ry + 3;
        for (let i = 0; i < N * 2; i++) {
          const a = (((i / (N * 2)) * 360 + 90) * Math.PI) / 180,
            u = Math.round(X + rx * Math.cos(a)),
            v = Math.round(Y + ry * Math.sin(a));
          if (i % 2) q.r(u, v, 2, 2, '#c3cbe0');
          else {
            q.r(u - 1, v, 3, 1, '#fff'); q.r(u, v - 1, 1, 3, '#fff'); q.r(u, v, 1, 1, '#dfe6f7');
          }
        }
        const m = X, t = Y + ry;
        q.r(m - 1, t, 3, 3, '#fff'); q.r(m - 3, t + 3, 7, 2, '#dfe6f7'); q.r(m - 2, t + 3, 2, 1, '#fff');
        q.r(m + 1, t + 3, 2, 1, '#fff'); q.r(m - 1, t + 5, 3, 2, '#fff');
        const c = t + 11;
        poly(q, '#f7b51c', m - 1, c - 5, m + 2, c - 5, m + 6, c - 1, m + 6, c + 2, m + 2, c + 6, m - 1, c + 6, m - 5, c + 2, m - 5, c - 1);
        poly(q, '#ffe27a', m - 1, c - 5, m + 2, c - 5, m, c - 2, m - 2, c, m - 5, c + 1, m - 5, c - 1);
        poly(q, '#d98a0a', m + 6, c, m + 6, c + 2, m + 2, c + 6, m - 1, c + 6, m + 1, c + 3, m + 3, c + 1);
        q.r(m - 1, c - 2, 1, 1, '#fff');
      }),
    ),
    x - rx - 4,
    y - ry - 3,
  );
  const q = step(4, 12);
  if (q < 3) {
    const l = q == 1 ? 3 : 1;
    p.r(x + 3 - l, y + ry + 9, 2 * l + 1, 1, '#fff');
    p.r(x + 3, y + ry + 9 - l, 1, 2 * l + 1, '#fff');
  }
  // tapped: the stone flashes, then sparkles run up both sides of the chain
  const t = playing.diamond;
  if (t === undefined) return;
  const size = (at, big) => {
    const k = (t - at) / 0.42;
    return k < 0 || k >= 1 ? -1 : Math.round(big * Math.sin(k * Math.PI));
  };
  glint(p, x + 1, y + ry + 11, size(0, 13), '#fff3b0');
  glint(p, x + 1, y + ry + 11, size(0.5, 8), '#fff3b0');
  [
    [9, 4, 0.1], [-8, 15, 0.18], [10, 18, 0.3], [-10, 5, 0.36], [3, 22, 0.44],
  ].forEach(([a, b, at]) => glint(p, x + a, y + ry + b, size(at, 5), '#ffe27a'));
  for (let i = 1; i < 6; i++)
    for (const s of [-1, 1]) {
      const a = ((90 + s * i * 32) * Math.PI) / 180;
      glint(p, Math.round(x + rx * Math.cos(a)), Math.round(y + ry * Math.sin(a)), size(0.12 * i + 0.1, i % 2 ? 4 : 3), '#fff');
    }
};
// a tall stack of magazines with Andie's issue standing on top
const pile = (p, x, y) => {
  p.r(x - 1, y, 46, 2, 'rgba(20,10,25,.35)');
  const art = ART.magazines[0];
  p.img(art, x, y - 82);
  // tapped, the top issue's cover swings open to the left, waits, and shuts again
  const [k] = tween(playing.mags, [[0, 0], [0.5, 1], [1.45, 1], [1.95, 0]]);
  if (k <= 0) return;
  const X = x + 8, Y = y - 72;
  p.img(ART['magazine-page'][0], X, Y);
  const a = k * 2.55, c = Math.cos(a), s = Math.sin(a), n = Math.max(1, Math.round(Math.abs(c) * 31));
  for (let j = 0; j <= n; j++) {
    const d = j / n, at = X + (c > 0 ? j : -j), up = Y - Math.round(d * s * 7), u = Math.round(d * 31);
    if (c > 0) p.g.drawImage(art, 8 + u, 10, 1, 44, at, up, 1, 44);
    else {
      p.r(at, up, 1, 44, K);
      if (j && j < n) p.r(at, up + 1, 1, 42, j < 3 ? '#cdbf9c' : '#f1e6cc');
      if (j > 3 && j < n - 3) for (const b of [8, 12, 16, 20]) p.r(at, up + b, 1, 1, '#cbbf9f');
    }
  }
};
// two tickets, one on the other. Tapped, they slide open like a fan and shut again, both turning around their right end:
// the white and blue one anticlockwise, the orange one clockwise. Each pose is 2 degrees further, starting at -2
const tickets = (p, x, y) => {
  const [k] = tween(playing.tickets, [
      [0, 0],
      [0.42, 1.12],
      [0.52, 1],
      [0.85, 1],
      [1.22, -0.1],
      [1.32, 0],
    ]),
    up = 18 + (k > 0 ? Math.round(3 * Math.min(1, k)) : 0);
  p.img(ART['ticket-orange'][Math.round(12 * k) + 1], x, y - up);
  p.img(ART['ticket-white'][Math.round(8.5 * k) + 1], x, y - up);
};
// the open magazine: two pages rising toward the fold
const magazine = (p, x, y, w, h) => {
  const m = (w / 2) | 0,
    rise = (i) => {
      const k = Math.abs(i - m) / m;
      return Math.round(3 * Math.sin(k * Math.PI) * 0.9 - (k < 0.06 ? -1 : 0));
    };
  p.r(x - 1, y + h + 1, w + 2, 3, 'rgba(20,10,25,.4)');
  p.r(x - 3, y + 4, w + 6, h - 1, K); p.r(x - 2, y + 5, w + 4, h - 3, '#f4d35e');
  p.r(x - 2, y + h, w + 4, 1, '#c79a26');
  for (let i = 0; i < w; i++) {
    const t = y + 4 - rise(i), z = y + h - t;
    p.r(x + i, t - 1, 1, z + 2, K);
    p.r(x + i, t, 1, z, Math.abs(i - m) < 2 ? '#cdbf9c' : Math.abs(i - m) < 5 ? '#ece2c8' : '#fffdf5');
  }
  p.r(x, y + 4, 1, h - 4, K);
  p.r(x + w - 1, y + 4, 1, h - 4, K);
};
// Krull sitting up on the table in his blue sweater
const krull = (p, x, y) => {
  p.r(x + 4, y + 59, 34, 2, 'rgba(20,10,25,.35)');
  // a slow wag all the time; tapped, a fast one, with happy closed eyes
  const t = playing.dog, wag = t === undefined ? Math.round(2 * wave(8)) : Math.round(4 * Math.sin(t * 34));
  if (t !== undefined) y -= Math.abs(Math.round(Math.sin(t * 17)));
  p.img(ART['dog-tail'][wag + 4], x, y);
  p.img(ART.dog[t !== undefined ? 2 : blink(0.45) ? 1 : 0], x, y);
};
const chain = (L, w) => [L.flat ? 20 : w > 300 ? 23 : 20, L.flat ? (L.set > 9 ? 5 : 3) : 10];
function homeScene(p, w, h, L) {
  const { b, cx } = L;
  p.g.drawImage(
    keep('h' + w + ',' + h, () =>
      grid(w, h, (q) => {
        q.g.translate(w, 0);
        q.g.scale(-1, 1);
        street(q, w, b, w - L.edge, w - L.door - 52, w - L.x - 66);
      }),
    ),
    0,
    0,
  );
  const far = w > 300, x = L.x, y = b - 137 + step(4, 2), cx0 = cx - 234;
  if (far) {
    p.img(ART.taxi[0], cx0, b - 54);
    if (step(2, 2)) p.r(cx0 + 123, b - 28, 3, 4, '#fff6cf');
  }
  const glow = (gx, gy, r) => {
    p.g.globalAlpha = 0.16 + 0.03 * wave(4);
    disc(p, gx, gy, r, '#ffe9a8');
    disc(p, gx, gy, Math.round(r * 0.6), '#ffe9a8');
    p.g.globalAlpha = 1;
  };
  if (far) {
    const q = cx - 228;
    p.r(q, b - 112, 3, 112, K);
    p.r(q + 1, b - 111, 1, 111, '#59608c');
    glow(q + 1, b - 116, 20);
    p.box(q - 4, b - 122, 11, 12, '#ffe9a8');
    p.r(q - 5, b - 124, 13, 3, K);
  }
  // a round bush with string lights, and the lantern on the wall above them
  const t = far ? cx - 84 : x + 4;
  p.r(t - 1, b - 60, 3, 60, '#5a3a26');
  disc(p, t, b - 78, 20, K);
  disc(p, t, b - 78, 19, '#1f4a34');
  disc(p, t - 4, b - 83, 11, '#2f6a48');
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, q = 5 + ((i * 5) % 14);
    p.r(Math.round(t + Math.cos(a) * q), Math.round(b - 78 + Math.sin(a) * q), 2, 2, (i + step(4, 4)) % 4 ? '#ffe28a' : '#fffbe0');
  }
  const n = x + 66;
  p.r(n - 1, b - 170, 3, 10, K);
  p.r(n - 5, b - 162, 11, 3, K);
  glow(n, b - 150, far ? 20 : 16);
  poly(p, K, n - 6, b - 159, n + 7, b - 159, n + 5, b - 141, n - 4, b - 141);
  poly(p, '#ffefb8', n - 4, b - 157, n + 5, b - 157, n + 3, b - 143, n - 2, b - 143);
  p.r(n, b - 157, 1, 14, '#c98d2e');
  p.r(n - 2, b - 141, 5, 2, K);
  pair(p, x, y);
  // table
  p.r(0, b, w, h - b, '#8a5c38'); p.r(0, b, w, 1, K); p.r(0, b + 1, w, 2, '#b98252');
  for (let q = b + 10; q < h - 6; q += 8) p.r(0, q, w, 1, '#744a2b');
  p.r(0, h - 6, w, 1, K);
  p.r(0, h - 5, w, 5, '#5e3a20');
  // back row first, then what sits closer to us
  if (L.dog) bigFern(p, L.fern, b + 6);
  ball(p, L.ball, L.ballY);
  if (L.mags) pile(p, L.mags, L.magsY);
  if (L.tix && !L.flat) tickets(p, L.tix, L.tixY);
  if (L.dog) { p.img(ART.notepad[0], L.pad, L.padY); p.img(ART.cards[0], L.cards, L.cardsY); }
  cokes(p, L.cup, b + L.set, w);
  if (L.dog) krull(p, L.dog, b - 43);
  magazine(p, L.mx, L.my, L.mw, L.mh);
  if (L.tix && L.flat) tickets(p, L.tix, L.tixY);
  necklace(p, L.neck, L.neckY, ...chain(L, w));
  // a small picture and some lines of the article under the play button
  if (L.mh < 50) return;
  const m = L.mx + (L.mw >> 1);
  for (let i = 0; i < 3; i++) p.r(m + 9, L.my + L.mh - 13 + i * 4, (L.mw >> 1) - (i == 2 ? 34 : 18), 1, '#cbbf9f');
}

// ---------- The sunset road and the birds ----------
// ---- picking a machine: Ben and Andie on the motorcycle by the sea at sunset ----
const SKY = ['#5f3a96', '#8a3fa0', '#b8459f', '#e2509a', '#ff5f86', '#ff7364', '#ff8d52', '#ffad5c', '#ffc97c'];
const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
// one row of clouds, 320 wide, that wraps around: puffy tops, flat undersides and long thin tails
const cloudRow = (seed, n, tall, [top, mid, low]) =>
  grid(320, tall + 8, (p) => {
    const put = (x, y, w, h, c) => {
      x = ((x % 320) + 320) % 320;
      p.r(x, y, w, h, c);
      p.r(x - 320, y, w, h, c);
    };
    for (let i = 0; i < n; i++) {
      const x = Math.round(((i + rnd(i, seed) * 0.7) * 320) / n),
        wide = (60 + rnd(i, seed + 1) * 70) | 0,
        base = Math.round(tall * (0.62 + rnd(i, seed + 2) * 0.38)),
        peak = tall * (0.35 + rnd(i, seed + 3) * 0.3),
        a = rnd(i, seed + 4) * 9;
      for (let k = 0; k < wide; k += 2) {
        const t = k / wide,
          env = Math.pow(Math.sin(Math.PI * t), 1.3),
          t1 = Math.max(1, Math.round(peak * env * (0.55 + 0.3 * Math.abs(Math.sin(k * 0.13 + a)) + 0.15 * Math.abs(Math.sin(k * 0.31 + a * 2))))),
          d = Math.round(env * 3);
        put(x + k, base - t1, 2, t1 + d, mid);
        put(x + k, base - t1, 2, Math.max(1, Math.round(t1 * 0.35)), top);
        put(x + k, base + d - 2, 2, 2, low);
      }
      put(x - 14, base, 40, 1, mid);
      put(x + wide - 22, base + 1, 46, 2, low);
      put(x + wide - 10, base - 3, 24, 1, top);
    }
  });
const skyArt = (w, hz) =>
  grid(w, hz, (p) => {
    SKY.forEach((c, i) => {
      const y = Math.round(hz * Math.pow(i / SKY.length, 0.92));
      p.r(0, y, w, hz - y, c);
      if (i)
        for (let x = 0; x < w; x += 4) {
          const n = Math.round(rnd(x >> 4, i) * 2);
          p.r(x, y - n, 4, n, c);
        }
    });
  });
// F is where the wheels touch the road, bx the middle of the motorcycle
const sunsetRoad = (p, w, h, { F, bx, sx, sr }) => {
  const hz = F - 48, key = w + ',' + hz;
  p.g.drawImage(keep('sky' + key, () => skyArt(w, hz)), 0, 0);
  const row = (k, y, v, n, tall, c) => {
    const im = keep('cl' + k + tall, () => cloudRow(k, n, tall, c)), d = Math.round(now * v) % 320;
    for (let x = d - 320; x < w; x += 320) p.g.drawImage(im, x, Math.round(y - tall * 0.6));
  };
  for (let i = 0; i < w / 14; i++) {
    const y = Math.round(rnd(i, 7) * hz * 0.3), a = wave(8, rnd(i, 9)) * 0.5 + 0.5;
    p.g.globalAlpha = 0.15 + 0.85 * a;
    p.r(Math.round(rnd(i, 3) * w), y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#ffe9b8');
  }
  p.g.globalAlpha = 1;
  row(11, hz * 0.16, 1 / 3, 5, Math.min(44, hz * 0.3) | 0, ['#ff8cc0', '#f763ae', '#c84aa6']);
  row(23, hz * 0.42, 2 / 3, 5, Math.min(40, hz * 0.28) | 0, ['#ffa07e', '#ff6fa0', '#e8508f']);
  // the sun, cut by bands near the water
  for (let y = -sr; y <= 0; y++) {
    const a = Math.round(Math.sqrt(sr * sr - y * y)), t = -y;
    if ([[2, 2], [8, 2], [15, 1]].some(([s, n]) => t >= s && t < s + n)) continue;
    p.r(sx - a, hz + y, 2 * a, 1, t > sr * 0.55 ? '#ff5a36' : '#ff4430');
  }
  row(37, hz * 0.72, 1, 4, Math.min(22, hz * 0.18) | 0, ['#ffc27a', '#ff9c5c', '#ff7a5c']);
  // sea with moving streaks and the sun on the water
  p.r(0, hz, w, F - hz, '#4f8a86');
  p.r(0, hz, w, 1, '#ffb070');
  for (let i = 0; i < w / 5; i++) {
    const v = (i % 3) - 1 || 1, x = ((Math.round(rnd(i, 1) * w + now * v * 2) % w) + w) % w;
    p.r(x, hz + 2 + Math.floor(rnd(i, 2) * 18), 5 + Math.round(rnd(i, 4) * 9), 1, ['#7fb09a', '#36686f', '#c9c08a'][i % 3]);
  }
  for (let i = 0; i < 9; i++) {
    const a = Math.round(sr * (0.85 - i * 0.07) + 3 * wave(4, i * 0.37));
    p.r(sx - a + (i % 2 ? 4 : -3), hz + 1 + i * 2, 2 * a, 1, i % 2 ? '#ff9a62' : '#ff7a52');
  }
  // railing and road slide past while the motorcycle keeps its place
  const go = Math.round(now * 52), rail = F - 29;
  p.r(0, rail, w, 3, '#8c2a62'); p.r(0, rail, w, 1, '#d9507c'); p.r(0, rail + 8, w, 2, '#7a2258');
  for (let x = (go % 26) - 26; x < w; x += 26) {
    p.r(x, rail, 4, 16, '#8c2a62');
    p.r(x, rail, 1, 16, '#d9507c');
  }
  p.r(0, F - 14, w, h, '#5e1f52'); p.r(0, F - 12, w, h, '#f0604e'); p.r(0, F - 12, w, 2, '#ff8a62');
  for (let i = 0; i < w / 16; i++) {
    const x = ((Math.round(rnd(i, 5) * w) + go * 2) % (w + 40)) - 40;
    p.r(x, F - 8 + Math.floor(rnd(i, 6) * (h - F + 8)), 16 + (i % 3) * 6, 1, i % 2 ? '#ff8a62' : '#d44a4c');
  }
  const f = Math.floor(now * 8) % 4;
  p.r(bx - 32, F - 1, 66, 3, 'rgba(60,10,50,.45)');
  p.img(ART.motorcycle[f], bx - 37, F - 50 - step(0.5, 2));
};
const FLY_W = 74;
const FLY_H = 96;
const mirrored = (c) => {
  const m = document.createElement('canvas'), g = m.getContext('2d');
  m.width = c.width;
  m.height = c.height;
  g.scale(-1, 1);
  g.drawImage(c, -c.width, 0);
  return m;
};
// a gull that carries one machine. Its poses: wings up, level, down, level, then the same four with its eyes shut
const flier = (p, f, shut, back, machine) => {
  for (const [a, b, c, d] of [[23, 27, 6, 49], [33, 27, 53, 49]]) {
    line(p, a, b, c, d, K); line(p, a + 1, b, c + 1, d, '#f4d9a0'); line(p, a + 2, b, c + 2, d, K);
  }
  machine();
  for (const x of [4, 52]) p.box(x, 46, 5, 5, '#f4d9a0');
  const n = f + 4 * shut;
  p.g.drawImage(back ? keep('gullback' + n, () => mirrored(ART.bird[n])) : ART.bird[n], 1, 0);
  p.r(23, 27, 2, 2, '#ff9d2e');
  p.r(32, 27, 2, 2, '#ff9d2e');
};
