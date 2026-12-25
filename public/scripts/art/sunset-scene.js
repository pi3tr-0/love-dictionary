// Picking a machine: Ben and Andie on the motorcycle by the sea at sunset, and the gulls that carry the machines.

import { now, step, wave } from './clock.js';
import { ART } from './pictures.js';
import { grid, K, keep, line } from './shapes.js';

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
export const sunsetRoad = (p, w, h, { F, bx, sx, sr }) => {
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
export const FLY_W = 74;
export const FLY_H = 96;
const mirrored = (c) => {
  const m = document.createElement('canvas'), g = m.getContext('2d');
  m.width = c.width;
  m.height = c.height;
  g.scale(-1, 1);
  g.drawImage(c, -c.width, 0);
  return m;
};
// a gull that carries one machine. Its poses: wings up, level, down, level, then the same four with its eyes shut
export const flier = (p, f, shut, back, machine) => {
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
