// The home screen for How to Lose a Guy: the evening he picks her up, seen from behind a table
// with her open magazine on it. Works at any size; b is the top edge of the table.

import { blink, step, talk, wave } from './clock.js';
import { ART } from './pictures.js';
import { disc, grid, K, keep, poly, rnd } from './shapes.js';
import { tabletop } from './table.js';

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
    const x = Math.floor(rnd(i, 1) * w), y = Math.floor(rnd(i, 2) * Math.max(20, b - 90));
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
  for (let y = b - 8; y > -12; y -= 12) {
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
  tabletop(p, w, h, L, () => magazine(p, L.mx, L.my, L.mw, L.mh));
  // a small picture and some lines of the article under the play button
  if (L.mh < 50) return;
  const m = L.mx + (L.mw >> 1);
  for (let i = 0; i < 3; i++) p.r(m + 9, L.my + L.mh - 13 + i * 4, (L.mw >> 1) - (i == 2 ? 34 : 18), 1, '#cbbf9f');
}
