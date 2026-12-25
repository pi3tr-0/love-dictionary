// The home screen for How to Lose a Guy: the evening he picks her up, seen from behind a table
// with her open magazine on it. Works at any size; b is the top edge of the table.

import { blink, step, talk, wave } from './clock.js';
import { ART } from './pictures.js';
import { disc, grid, K, keep, line, part, poly } from './shapes.js';
import { hops, playing, tween } from './taps.js';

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
// a sprite in the air: its shadow stays on the table and shrinks, and it squashes a little as it lands
const airborne = (p, c, x, y, { up, land }) => {
  if (land) p.g.drawImage(c, x - 1, y + 3, c.width + 2, c.height - 3);
  else p.g.drawImage(c, x, y - up);
};
const shade = (p, x, y, w, up) => {
  const s = Math.min(w >> 2, up >> 2);
  p.r(x + s, y, w - 2 * s, 2, 'rgba(20,10,25,.35)');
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
export const chain = (L, w) => [L.flat ? 20 : w > 300 ? 23 : 20, L.flat ? (L.set > 9 ? 5 : 3) : 10];
export function homeScene(p, w, h, L) {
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
