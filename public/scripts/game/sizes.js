// How big everything is and where it stands, worked out from the size of the window.

import { MACHINES } from '../../notes.js';
import { FLY_H, FLY_W } from '../art/sunset-scene.js';
import { $, calm } from './helpers.js';
import { state } from './state.js';

// w and h are the window in art pixels, and S is how many page pixels one of those is wide.
// mx is the left edge of the big machine, and lift is how far it stands above the bottom.
// roomy means the machine shares the home screen's table, which phones and tablets have no room for.
// rows means the birds don't all fit side by side, and side means a low, wide window
export const S = 3;
export let w = 132, h = 186, side = false, rows = false, roomy = false, mx = 28, lift = 0;
// where things stand on the home screen
export let H = {};
const homeSpots = () => {
  const wide = w > 300,
    cx = w >> 1,
    small = !wide && h < 235,
    strip = (w - (wide ? 164 : 118)) / 2 < 62 ? (small ? 23 : 28) : 0,
    b = h - strip - (wide ? (h > 240 ? 92 : 80) : small ? 58 : 98),
    mw = wide ? 164 : 118,
    mh = wide ? 58 : small ? 44 : 60;
  H = {
    b,
    cx,
    set: small ? 9 : 13,
    mx: cx - (mw >> 1),
    my: b + (wide ? (h > 240 ? 17 : 11) : small ? 10 : 29),
    mw,
    mh,
    x: cx - 66,
    edge: wide ? cx - 104 : Math.max(6, cx - 112),
    door: cx + 12,
    ...(wide
      ? (() => {
          const big = w > 380, low = h > 240 ? 0 : -8, out = Math.max(0, Math.min(46, ((w - 467) / 3) | 0));
          return {
            ball: big ? cx - 106 : cx - 100,
            ballY: b + 24,
            mags: big ? cx - 178 : Math.max(2, cx - 156),
            magsY: b + 72 + low,
            neck: cx + 114,
            neckY: b + (h > 240 ? 39 : 33),
            cup: cx + 93,
            dog: big ? Math.min(cx + 162 + out, w - 52) : 0,
            fern: Math.max(28, cx - 205 - out),
            tix: big ? cx - 128 : 0,
            tixY: b + 50 + low,
            pad: Math.max(4, cx - 222 - out),
            padY: b + 44 + low,
            cards: Math.min(cx + 156 + out, w - 58),
            cardsY: b + 29 + (low ? -7 : 0),
          };
        })()
      : w > 200
        ? { ball: 56, ballY: b + 24, mags: 3, magsY: b + 76, neck: w - 32, neckY: b + 38, cup: w - 52 }
        : {
            ball: 20,
            ballY: b + (small ? 10 : 14),
            mags: 0,
            flat: 1,
            tix: 7,
            tixY: h - (small ? 24 : 28),
            neck: small ? cx - 4 : cx - 2,
            neckY: b + (small ? 3 : 8),
            cup: w - 41,
          }),
  };
};
export const rollSpots = () => {
  const out = Math.min(70, Math.max(0, ((w - 132) / 3) | 0));
  return {
    fern: Math.min(mx + 90 + out, Math.max(mx + 81, w - 29)),
    mags: side ? (mx + 36 + out / 2) | 0 : mx - 28 - out,
    dog: mx - 28 + ((out / 2) | 0),
  };
};
// the road runs along the bottom, so the sky is free for the birds. Beside the fifth bird on phones, in the middle elsewhere
export let R = { F: 150, bx: 70, sx: 70, sr: 40 };
const roadSpots = (per) => {
  const F = h - 11, phone = per == 2;
  R = { F, bx: !rows || !calm ? w >> 1 : phone ? w - 36 : Math.round(w * 0.83), sx: w >> 1, sr: phone && rows ? 40 : Math.min(48, F - 60) };
};

// the whole page shrinks and grows with the window, with no steps. Each form has a size it was drawn at and is scaled to fit.
// Only when its text would get too small to read does the next form, with fewer things side by side, take over
export let VW = 390, VH = 844, ph = true;
const FORMS = { wide: [1400, 800], middle: [800, 760], phone: [390, 640] };
const fit = () => {
  const W = innerWidth, H = innerHeight, k = (f) => Math.min(W / FORMS[f][0], H / FORMS[f][1]), tall = H > W * 1.2;
  const q =
    !tall && k('wide') >= 0.6
      ? k('wide')
      : k('middle') >= (tall ? 0.65 : 0.5) ? k('middle') : W >= 400 && W > H * 1.05 ? 0.5 : Math.max(k('phone'), W / 599);
  VW = W / q;
  VH = H / q;
  const b = document.body, c = b.classList;
  b.style.zoom = q;
  b.style.setProperty('--q', q);
  b.style.setProperty('--vw', VW + 'px');
  b.style.setProperty('--vh', VH + 'px');
  c.toggle('ph', VW <= 600);
  c.toggle('nb', VW <= 760);
  c.toggle('wd', VW >= 900);
  c.toggle('tiny', VW <= 600 && VH <= 700);
  c.toggle('short', VH < 720);
};
// Nothing here is a fixed screen size. The room one bird needs is measured (its art, or its bubble if that is wider),
// and the largest size and arrangement that fit the free sky are used, with at most three birds at a time.
// Every bird has a spot of its own, and its own clock and way in and out, so they can't cross, and holding one
// (hover or keyboard focus) leaves the others flying
const GAP = 12;
export let BOB = 6;
const bubble = document.createElement('canvas').getContext('2d');
export const birdBox = (z) => {
  BOB = ph ? S : 2 * S;
  const f = ph ? 10 : 12;
  bubble.font = f + 'px ' + getComputedStyle($('five')).fontFamily;
  const text = Math.max(...MACHINES.map((m) => bubble.measureText(m.label).width));
  return { w: Math.ceil(Math.max(text + (ph ? 22 : 28), FLY_W * z)) + GAP, h: Math.ceil(FLY_H * z) + (ph ? 46 : 52) + 2 * BOB + S + 1 };
};
// works all of it out again for the window as it is now
export const measure = () => {
  fit();
  w = Math.ceil(VW / S);
  h = Math.ceil(VH / S);
  side = VH < 720 && VW > 800;
  mx = Math.round(w / 2) - 31;
  homeSpots();
  roomy = w > 300;
  // on the shared table it stands where the open magazine would end
  lift = state.screen != 'roll' ? 0 : roomy ? h - H.my - H.mh : 8;
  ph = VW <= 600;
  rows = VW - 16 < 5 * birdBox(S).w;
  roadSpots(ph ? 2 : 3);
};
