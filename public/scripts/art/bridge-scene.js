// The scene behind the big machine: the Manhattan Bridge at any size, its train and gulls, and the table.
// b is the top of the table.

import { now, step, wave } from './clock.js';
import { ART } from './pictures.js';
import { disc, K, line } from './shapes.js';

export const bigBridge = (p, w, b, towerTop) => {
  const B = '#4f7fae',
    D = '#345a82',
    L = '#86b0d4',
    deck = b - 52,
    cx = (w / 2) | 0,
    half = Math.round(Math.min(150, Math.max(50, w * 0.33))),
    T1 = cx - half,
    T2 = cx + half,
    top = towerTop + 3;
  for (let i = 0; i * 6 < w; i++) {
    const tall = 5 + ((i * 7) % 11) + ((i * 13) % 17 == 0 ? 10 : 0);
    p.r(i * 6, b - 28 - tall, 6, tall, i % 2 ? '#9db6cc' : '#8ea9c2');
  }
  p.r(0, b - 28, w, 28, '#4a93c4');
  for (let i = 0; i < w / 7; i++) p.r((i * 43) % w, b - 25 + ((i * 11) % 23), 7, 1, '#8cc4e6');
  const low = deck - 6,
    cy = (x) => {
      const k = (x - cx) / half, edge = (low - top) / 70;
      return x < T1 ? top + (T1 - x) * edge : x > T2 ? top + (x - T2) * edge : low - (low - top) * k * k;
    };
  for (let x = 0; x < w; x += 4) {
    const y = Math.round(cy(x));
    if (y < deck) p.r(x, y, 1, deck - y, '#7fa6c8');
  }
  for (let x = 0; x < w; x++) {
    const y = Math.round(cy(x)), y2 = Math.round(cy(x + 1));
    if (y < deck) p.r(x, Math.min(y, y2), 1, Math.abs(y2 - y) + 2, D);
  }
  for (const c of [T1, T2]) {
    for (const o of [-10, 6]) {
      p.r(c + o - 1, top + 1, 6, b - 20 - top, K); p.r(c + o, top + 1, 4, b - 20 - top, B);
      p.r(c + o, top + 1, 1, b - 20 - top, L); p.r(c + o + 3, top + 1, 1, b - 20 - top, D);
    }
    for (let y = top + 10; y < deck - 12; y += 14) {
      line(p, c - 6, y, c + 5, y + 12, D);
      line(p, c + 5, y, c - 6, y + 12, D);
      p.r(c - 6, y + 13, 12, 1, B);
    }
    p.r(c - 12, top - 3, 25, 5, K); p.r(c - 11, top - 2, 23, 3, B); p.r(c - 11, top - 2, 23, 1, L);
    p.r(c - 6, top + 2, 12, 6, B); p.r(c - 4, top + 5, 8, 3, '#8fd0f2'); p.r(c - 3, top + 4, 6, 1, '#8fd0f2');
    for (const o of [-9, 7]) {
      p.r(c + o, top - 5, 3, 2, K);
      disc(p, c + o + 1, top - 7, 2, K);
      disc(p, c + o + 1, top - 7, 1, L);
    }
    p.box(c - 14, b - 20, 29, 11, '#c9bda6');
    p.r(c - 13, b - 13, 27, 3, '#a4967d');
  }
  p.r(0, deck, w, 14, K); p.r(0, deck + 1, w, 2, L); p.r(0, deck + 3, w, 10, '#a9cbe4');
  for (let x = 0; x < w; x += 8) {
    line(p, x, deck + 3, x + 4, deck + 12, B);
    line(p, x + 4, deck + 12, x + 8, deck + 3, B);
  }
  p.r(0, deck + 11, w, 2, B);
};
// the bridge's braces on their own, so the train can pass behind them on the lower level
export const braces = (p, w) => {
  const B = '#4f7fae';
  for (let x = 0; x < w; x += 8) {
    line(p, x, 0, x + 4, 9, B);
    line(p, x + 4, 9, x + 8, 0, B);
  }
  p.r(0, 8, w, 2, B);
};
// every 20 seconds a silver subway train crosses from right to left, the other way from the cab
export const train = (p, w, b, over) => {
  const x = w - Math.round((now % 20) * 78);
  if (x < -ART.train[0].width) return;
  p.img(ART.train[0], x, b - 49);
  p.g.drawImage(over, 0, b - 49);
};
// every 24 seconds three gulls cross the sky
export const gulls = (p, w, b) => {
  const x = Math.round(((now + 10) % 24) * 36) - 20, y = Math.max(34, Math.round((b - 88) * 0.42));
  if (x > w + 60) return;
  for (const [i, dx, dy] of [[0, 0, 0], [1, -25, 10], [2, -49, -3]]) {
    const f = [0, 1, 2, 1][step(0.8, 4, i * 0.3)];
    p.img(ART.gull[f], x + dx, y + dy + Math.round(1.5 * wave(3, i * 0.3)));
  }
};
export const table = (p, w, h, b) => {
  p.r(0, b, w, h - b, '#8a5c38'); p.r(0, b, w, 1, K); p.r(0, b + 1, w, 2, '#b98252');
  for (let y = b + 10; y < h - 6; y += 8) p.r(0, y, w, 1, '#744a2b');
  p.r(0, h - 6, w, 1, K);
  p.r(0, h - 5, w, 5, '#5e3a20');
};
