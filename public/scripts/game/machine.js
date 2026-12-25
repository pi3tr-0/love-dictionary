// The big machine: lever, reels, win and capsule. Drawing it is in draw-scene.js.

import { PITCH } from '../art/slot-machine.js';
import { got, ONLINE, save, saved, sync } from './collection.js';
import { calm } from './helpers.js';
import { draw, faces, icons, strip } from './odds.js';
import { state } from './state.js';

export const TICK = 1 / 24, DOME = 34, BALL = 5.6;
export const big = { state: 'idle', u: 0, tick: 0, lever: 0, hot: null, drop: null, bits: [], reels: [], ox: 28, landed() {} };
// a neat pile to start with; it only tumbles once the lever has been pulled
big.balls = [
  [8, 27, 'common'], [19, 28, 'rare'], [30, 27, 'common'], [41, 28, 'mythical'], [13, 18, 'mythical'], [24, 17, 'common'],
  [35, 18, 'rare'], [19, 8, 'rare'], [30, 8, 'common'],
].map(([x, y, t]) => ({ x: x + 5.5, y: y + 5.5, px: x + 5.5, py: y + 5.5, t }));
// capsules in the dome are circles with gravity, kept inside the glass
const tumble = (m) => {
  const b = m.balls;
  for (const q of b) {
    const vx = (q.x - q.px) * 0.96, vy = (q.y - q.py) * 0.96;
    q.px = q.x;
    q.py = q.y;
    q.x += vx;
    q.y += vy + 0.12;
  }
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < b.length; i++)
      for (let j = i + 1; j < b.length; j++) {
        const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < 2 * BALL) {
          const f = (2 * BALL - d) / d / 2;
          p.x -= dx * f;
          p.y -= dy * f;
          q.x += dx * f;
          q.y += dy * f;
        }
      }
    for (const q of b) {
      q.x = Math.min(53 - BALL, Math.max(7 + BALL, q.x));
      if (q.y > 11) q.in = true;
      q.y = Math.min(DOME + 4 - BALL, Math.max(q.in ? 10.6 : -60, q.y));
    }
  }
};
const kick = (m, f) => m.balls.forEach((b) => { b.px = b.x - (Math.random() - 0.5) * f; b.py = b.y + Math.random() * f; });
// gold sparkles for a mythical
export const sparks = (p, m) =>
  m.bits.forEach((b) => {
    if (b.life <= 0) return;
    const x = Math.round(b.x), y = Math.round(b.y), c = b.life % 6 < 3 ? '#fff6c4' : '#ffc72e';
    p.r(x, y, 1, 1, '#fff');
    if (b.life > 8) { p.r(x - 1, y, 3, 1, c); p.r(x, y - 1, 1, 3, c); }
  });
export const restReels = () => {
  const s = strip(state.mood);
  big.reels = faces(state.mood, 'common').map((f) => ({ strip: s, pos: s.indexOf(f) * PITCH }));
  big.hot = big.drop = null;
};
// The note is chosen first, and the reels then stop on icons that match its tier.
export let prize = null, isNew = false;
export function pull(m) {
  const note = draw(state.mood, prize), shown = faces(state.mood, note.tier), icon = (f) => icons(state.mood).includes(f);
  m.note = note;
  m.state = 'rolling';
  m.u = 0;
  m.kicks = 0;
  m.drop = m.hot = null;
  m.bits = [];
  m.out = false;
  // if the first two match, the last reel takes its time
  const s = m.reels[0].strip, full = PITCH * s.length, late = icon(shown[0]) && icon(shown[1]) ? 0.9 : 0, won = note.tier != 'common';
  m.wins = won ? [0, 1, 2].filter((i) => icon(shown[i])) : null;
  m.spins = shown.map((f, i) => {
    const a = m.reels[i].pos % full, b = s.indexOf(f) * PITCH;
    return {
      a,
      b,
      dist: ((b - a + full) % full) + full * (4 + i * 2 + (i == 2 && late ? 3 : 0)),
      len: calm ? 0.01 : 0.9 + i * 0.45 + (i == 2 ? late : 0),
    };
  });
  m.stopAt = 0.24 + m.spins[2].len;
  m.dropAt = m.stopAt + (note.tier == 'mythical' ? 1.3 : won ? 0.8 : 0.1);
}
// one tick of the machine, 24 a second. Ends with the capsule in the tray, waiting for a second tap
export function advance(m) {
  m.tick++;
  if (m.state == 'idle') return;
  tumble(m);
  tumble(m);
  for (const b of m.bits) {
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.09;
    b.life--;
  }
  if (m.state == 'ready') {
    // a small hop every second and a half, so it looks like it wants to be opened
    const t = (m.wait += 1) % 36;
    m.drop.y = 7 - (calm || t > 7 ? 0 : [1, 2, 3, 3, 2, 1, 0, 1][t]);
  }
  if (m.state != 'rolling') return;
  const u = (m.u += TICK);
  m.lever = u < 0.24 ? u / 0.24 : Math.max(0, 1 - (u - 0.24) / 0.35);
  m.spins.forEach((s, i) => {
    const k = Math.min(1, Math.max(0, (u - 0.24) / s.len));
    m.reels[i].pos = k == 1 ? s.b : s.a + s.dist * (1 - (1 - k) ** 2.4);
  });
  if (u > 0.24 && u < m.stopAt && (u - 0.24) / 0.3 > m.kicks) { m.kicks++; kick(m, 2.4); }
  if (u >= m.stopAt && !m.hot && m.wins) {
    m.hot = m.wins;
    if (m.note.tier == 'mythical') {
      kick(m, 3.5);
      m.bits = Array.from({ length: 34 }, () => ({
        x: m.ox + 30,
        y: 100,
        vx: (Math.random() - 0.5) * 3.6,
        vy: -1.2 - Math.random() * 2.6,
        life: (26 + Math.random() * 26) | 0,
      }));
    }
  }
  if (u >= m.dropAt) {
    // it counts as found now, so closing the page before reading it can't lose it
    if (!m.out) {
      m.out = true;
      prize = m.note;
      isNew = !got(prize);
      if (isNew) {
        saved.got.push(prize.id);
        if (ONLINE) saved.unsent.push(prize.id);
        save();
        sync();
      }
      const b = m.balls.filter((b) => b.t == m.note.tier).sort((a, b) => b.y - a.y)[0];
      if (b) {
        b.in = false;
        b.y = b.py = -12;
        b.x = b.px = 20 + Math.random() * 20;
      }
    }
    const k = Math.min(1, (u - m.dropAt) / 0.65),
      h = k < 0.45 ? 1 - (k / 0.45) ** 2 : k < 0.8 ? 0.3 * (1 - ((k - 0.625) / 0.175) ** 2) : 0;
    m.drop = { tier: m.note.tier, y: 7 - 20 * h };
    if (k == 1) {
      m.state = 'ready';
      m.wait = 0;
      m.landed();
    }
  }
}
