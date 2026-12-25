// The five birds, each carrying one mood's machine.

import { MACHINES } from '../../notes.js';
import { blink, now, step, wave } from '../art/clock.js';
import { pen } from '../art/shapes.js';
import { drawMachine, PALE, PITCH } from '../art/slot-machine.js';
import { tail } from '../art/sprites.js';
import { flier, FLY_H, FLY_W } from '../art/sunset-scene.js';
import { $, el } from './helpers.js';
import { strip } from './odds.js';
import { birdBox, BOB, ph, R, S, VW } from './sizes.js';

export const minis = MACHINES.map((m, i) => {
  const b = el('button'), cv = el('canvas');
  b.type = 'button';
  cv.width = FLY_W;
  cv.height = FLY_H;
  b.append(el('span', '', m.label), tail(), cv);
  $('five').append(b);
  return { cv, strip: strip(m), i };
});

// Birds on screens too narrow for all five.
// how many spots side by side in each row, from the top down
// zigzag is for phones: right, left, right, each starting halfway down the one before, so a bubble sits beside the machine above it
const FLOCKS = { row: [5], five: [3, 2], line: [3], column: [1, 1, 1], corner: [2, 1], zigzag: [1, 1, 1], pair: [2], stack: [1, 1], one: [1] };
export let sky = null, seats = [], resting = [];
export const leaveSeats = () => { seats = []; };
const canHover = matchMedia('(hover:hover)');
const soft = (t) => 1 - Math.pow(1 - t, 3);
export const air = () => {
  const top = 84,
    room = (R.F - 54) * S - top,
    order = ['line', 'column', 'corner', 'pair', 'stack', 'one'],
    sizes = ph ? [1.5, 4 / 3, 1.2, 1] : [3, 2.75, 2.5, 2.25, 2, 1.75, 1.5];
  // all five stay in the air, in a row or three over two, wherever they fit
  const fits = (k, z) => {
    const b = birdBox(z), l = FLOCKS[k];
    if (k == 'zigzag') return VW >= 1.5 * b.w + (FLY_W * z) / 2 && 2 * b.h <= room;
    return Math.max(...l) * b.w <= VW && l.length * b.h <= room;
  };
  let kind = 'one', z = sizes[sizes.length - 1];
  pick: for (const set of [ph ? [] : ['row', 'five'], ph ? ['column', 'zigzag'] : order.slice(0, 3), order.slice(3, 5), ['one']])
    for (const a of sizes) for (const k of set) if (fits(k, a)) { kind = k; z = a; break pick; }
  const b = birdBox(z),
    lanes = FLOCKS[kind],
    n = lanes.reduce((a, c) => a + c),
    zig = kind == 'zigzag',
    tall = zig ? Math.min(room / 2, b.h + 60) / 2 : Math.max(b.h, room / lanes.length),
    slack = zig ? 0 : tall - b.h;
  sky = {
    lanes,
    n,
    b,
    tall,
    zig,
    still: n == 5,
    stay: [0, 6, 9.6, 10.8][n],
    top,
    at: (lane, p) => {
      const q = lanes[lane], cw = VW / q, free = cw - b.w;
      if (zig) return { x: lane == 1 ? 0 : VW - b.w, y: top + BOB + tall * lane };
      return {
        x: cw * p + free * (q > 1 || lanes.length == 1 || kind == 'corner' ? 0.5 : [0.12, 0.88, 0.2][lane]),
        y:
          top +
          BOB +
          tall * lane +
          Math.min(slack, 150) * (q == 5 ? [0.05, 0.75, 0.4, 0.8, 0.1][p] : q == 3 ? [0.05, 0.8, 0.3][p] : q == 2 ? [0.1, 0.7][p] : 0.5),
      };
    },
  };
  if (kind != seats.kind) seatAll(kind);
  return z;
};
// each spot holds one bird for a while, then the mood that has been away longest takes its place
const WING = 1.2,
  seatAll = (kind) => {
    const n = sky.still ? 0 : sky.n;
    seats = [];
    seats.kind = kind;
    sky.lanes.forEach((q, lane) => {
      for (let p = 0; p < q && n; p++)
        seats.push({ lane, p, mood: seats.length, t: WING + 0.2 + ((sky.stay - 2 * WING) * (n - 1 - seats.length)) / n });
    });
    resting = [0, 1, 2, 3, 4].slice(n);
  };
const holds = (i) => minis[i].cv.parentNode.matches(canHover.matches ? ':hover,:focus-visible' : ':focus-visible');
export const flyOn = (dt) => {
  for (const s of seats) {
    if (holds(s.mood)) continue;
    s.t += dt;
    if (s.t >= sky.stay) {
      resting.push(s.mood);
      s.mood = resting.shift();
      s.t = 0;
    }
  }
};
// where bird i is now, or null while it is away. The rightmost spot of a row is reached from the right and the leftmost left
// to the left; the others come and go through the top of the sky. In a zigzag every bird comes and goes
// on its own side, turning around for one of the two, so nobody flies through anybody
const flight = (i) => {
  const { b, lanes, at, top, tall, stay } = sky;
  if (sky.still) return { ...(i < lanes[0] ? at(0, i) : at(1, i - lanes[0])), busy: false };
  const s = seats.find((s) => s.mood == i);
  if (!s) return null;
  const { lane, p, t } = s,
    to = at(lane, p),
    above = { x: to.x, y: -b.h - 20 },
    from = p == lanes[lane] - 1 ? { x: VW + 20, y: Math.max(top + BOB + tall * lane, to.y - 24) } : above,
    away = p ? above : { x: -b.w - 20, y: lane ? to.y : Math.max(top + BOB, to.y - 36) },
    turn = sky.zig && lane != 1;
  if (turn) away.x = VW + 20;
  else if (sky.zig) Object.assign(from, { x: -b.w - 20, y: to.y - 24 });
  const e = soft(Math.min(1, t / WING)), out = t > stay - WING ? Math.pow((t - stay + WING) / WING, 2) : 0;
  return {
    x: from.x + (to.x - from.x) * e + (away.x - to.x) * out,
    y: from.y + (to.y - from.y) * e + (away.y - to.y) * out,
    busy: e < 1 || out > 0,
    back: sky.zig && (turn ? out > 0 : e < 1),
  };
};
export const paintMinis = () =>
  minis.forEach(({ cv, strip, i }) => {
    const fly = document.body.classList.contains('fly'), at = fly && flight(i), b = cv.parentNode;
    if (fly) { b.style.visibility = at ? 'visible' : 'hidden'; if (!at) return; }
    const g = cv.getContext('2d'), t = Math.floor(now * 6) + i * 7, f = step(at && at.busy ? 0.4 : 0.8, 4, i * 0.37), p = pen(g);
    g.clearRect(0, 0, FLY_W, FLY_H);
    flier(p, f, blink(i * 0.21) ? 1 : 0, at && at.back, () =>
      drawMachine(g, 0, 33, PALE, {
        base: 0,
        lit: Math.floor(now * 22.5) + i * 4,
        lever: b.classList.contains('down') ? 0.88 : 0,
        reels: [0, 1, 2].map((k) => ({ strip, pos: (Math.min(6, Math.max(0, (t % 36) - k * 2)) * strip.length * PITCH) / 6 })),
      }),
    );
    const bob = Math.round((BOB / S) * wave(4, i * 0.23)) * S;
    if (at) {
      b.style.width = sky.b.w + 'px';
      b.style.zIndex = at.busy ? 0 : 1;
      b.style.transform = `translate(${Math.round(at.x / S) * S}px,${Math.round(at.y / S) * S + bob}px)`;
    } else b.style.transform = `translateY(${bob}px)`;
  });
