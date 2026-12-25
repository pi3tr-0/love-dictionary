// The table and everything on it that can be tapped, on the home screen and beside the big machine.

import { blink, step, wave } from './clock.js';
import { dropLeaves } from './leaves.js';
import { ART } from './pictures.js';
import { fronds, swing } from './props.js';
import { grid, K, keep, line, part, poly, SHADOW } from './shapes.js';
import { ease, hops, issue, playing, rustle, tween } from './taps.js';

export const table = (p, w, h, b) => {
  p.r(0, b, w, h - b, '#8a5c38'); p.r(0, b, w, 1, K); p.r(0, b + 1, w, 2, '#b98252');
  for (let y = b + 10; y < h - 6; y += 8) p.r(0, y, w, 1, '#744a2b');
  p.r(0, h - 6, w, 1, K);
  p.r(0, h - 5, w, 5, '#5e3a20');
};
// a sprite in the air: its shadow stays on the table and shrinks, and it squashes a little as it lands
const airborne = (p, c, x, y, { up, land }) => {
  if (land) p.g.drawImage(c, x - 1, y + 3, c.width + 2, c.height - 3);
  else p.g.drawImage(c, x, y - up);
};
const shade = (p, x, y, w, up) => {
  const s = Math.min(w >> 2, up >> 2);
  p.r(x + s, y, w - 2 * s, 2, SHADOW);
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
  p.r(x - 14, y + 27, 32, 2, SHADOW);
  const tips = [[-27, -14], [-23, -30], [-15, -42], [-5, -48], [7, -47], [17, -39], [25, -27], [28, -11]];
  fronds(p, x, y, tips, { fine: 50, bend: 3, drop: 14, shake: 1.2 * rustle() }, (X, Y, n, k, c) => {
    if (n % 4 || k <= 0.1) return;
    const q = Math.round(6 - Math.abs(k - 0.45) * 7);
    p.r(X - q, Y, 2 * q + 1, 1, c);
    p.r(X - q + 1, Y + 1, 2 * q - 1, 1, c);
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
  p.r(x - 1, y, 46, 2, SHADOW);
  const art = ART.magazines[0];
  p.img(art, x, y - 82);
  const open = ease(issue.k);
  if (open <= 0) return;
  swing(p, open, ART['magazine-page'][0], [x + 8, y - 72, 31, 44], 7, (u, at, up) => p.cut(art, 8 + u, 10, 1, 44, at, up), (at, up, j, n) => {
    p.r(at, up + 1, 1, 42, j < 3 ? '#cdbf9c' : '#f1e6cc');
    if (j > 3 && j < n - 3) for (const o of [8, 12, 16, 20]) p.r(at, up + o, 1, 1, '#cbbf9f');
  });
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
// her notepad. Tapped, the pen scribbles along three of the lines and lies down again, without leaving a mark.
// Every row of the list is [seconds, x and y of its tip, 1 while it writes]
const notepad = (p, x, y) => {
  const t = playing.pad;
  if (t === undefined) return p.img(ART.notepad[0], x, y);
  p.img(ART.notepad[1], x, y);
  const [u, v, on] = tween(t, [
    [0, 21, 31, 0], [0.3, 9, 14, 1], [0.95, 24, 12, 1], [1.1, 9, 18, 1], [1.7, 24, 16, 1], [1.85, 10, 22, 1], [2.4, 23, 20, 1],
    [2.7, 21, 31, 0],
  ]);
  p.img(ART.pen[0], x + Math.round(u + on * 1.3 * Math.cos(t * 30)) - 1, y + Math.round(v + on * 1.8 * Math.sin(t * 30)) - 22);
};
// Krull sitting up on the table in his blue sweater
const krull = (p, x, y) => {
  p.r(x + 4, y + 59, 34, 2, SHADOW);
  // a slow wag all the time; tapped, a fast one, with happy closed eyes
  const t = playing.dog, wag = t === undefined ? Math.round(2 * wave(8)) : Math.round(4 * Math.sin(t * 34));
  if (t !== undefined) y -= Math.abs(Math.round(Math.sin(t * 17)));
  p.img(ART['dog-tail'][wag + 4], x, y);
  p.img(ART.dog[t !== undefined ? 2 : blink(0.45) ? 1 : 0], x, y);
};
export const chain = (L, w) => [L.flat ? 20 : w > 300 ? 23 : 20, L.flat ? (L.set > 9 ? 5 : 3) : 10];
// L says where each thing stands. middle draws what stands in the middle: the open magazine or the machine
export const tabletop = (p, w, h, L, middle) => {
  table(p, w, h, L.b);
  // back row first, then what sits closer to us
  if (L.dog) bigFern(p, L.fern, L.b + 6);
  dropLeaves(p);
  ball(p, L.ball, L.ballY);
  if (L.mags) pile(p, L.mags, L.magsY);
  if (L.tix && !L.flat) tickets(p, L.tix, L.tixY);
  if (L.dog) { notepad(p, L.pad, L.padY); p.img(ART.cards[0], L.cards, L.cardsY); }
  cokes(p, L.cup, L.b + L.set, w);
  if (L.dog) krull(p, L.dog, L.b - 43);
  middle();
  if (L.tix && L.flat) tickets(p, L.tix, L.tixY);
  necklace(p, L.neck, L.neckY, ...chain(L, w));
};
