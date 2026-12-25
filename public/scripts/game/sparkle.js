// Extra gold sparkle around the note while it grows out of a mythical capsule. It bursts from
// the note's edges, leaves the words clear, and is gone after about three seconds.

import { calm } from './helpers.js';

export function burst(veil, note, scale = 3) {
  if (calm) return;
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    w = (c.width = Math.ceil(veil.clientWidth / scale)),
    h = (c.height = Math.ceil(veil.clientHeight / scale));
  c.className = 'glow';
  c.style.cssText = `position:absolute;left:0;top:0;margin:0;width:${w * scale}px;height:${h * scale}px;pointer-events:none;z-index:2`;
  veil.append(c);
  const bits = [], colors = ['#ffc72e', '#ffe27a', '#fff6c4'];
  let begin = 0, last = 0, made = 0;
  const plus = (x, y, s, k) => {
    g.fillStyle = k;
    g.fillRect(x - s, y, 2 * s + 1, 1);
    g.fillRect(x, y - s, 1, 2 * s + 1);
    g.fillStyle = '#fff';
    g.fillRect(x, y, 1, 1);
    if (s > 2) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
  };
  const frame = (ms) => {
    if (!c.isConnected) return;
    begin ||= ms;
    const t = (ms - begin) / 1000, dt = Math.min(0.05, (ms - (last || ms)) / 1000);
    last = ms;
    const v = veil.getBoundingClientRect(),
      n = note.getBoundingClientRect(),
      z = (scale * v.width) / veil.clientWidth,
      L = (n.left - v.left) / z,
      R = (n.right - v.left) / z,
      U = (n.top - v.top) / z,
      D = (n.bottom - v.top) / z;
    // 150 fly out while the note grows, then 50 slower ones twinkle around it
    const due = t < 0.45 ? 0 : Math.min(150, ((t - 0.45) / 0.5) * 150) + (t > 0.95 ? Math.min(50, ((t - 0.95) / 1.1) * 50) : 0);
    for (; made < Math.floor(due); made++) {
      const fast = made < 150,
        side = Math.random() * (R - L + D - U),
        flat = side < R - L,
        far = Math.random() < 0.5,
        x = flat ? L + side : far ? R : L,
        y = flat ? (far ? D : U) : U + side - (R - L);
      const a = Math.atan2(y - (U + D) / 2, (x - (L + R) / 2) * 0.7) + (Math.random() - 0.5) * 0.8,
        s = fast ? 30 + Math.random() * 110 : 4 + Math.random() * 10;
      bits.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (fast ? 14 : 0),
        fast,
        age: 0,
        life: 0.7 + Math.random() * 0.8,
        size: 1 + ((Math.random() * 3) | 0),
        k: colors[made % 3],
        beat: Math.random(),
      });
    }
    g.clearRect(0, 0, w, h);
    let alive = false;
    for (const b of bits) {
      b.age += dt;
      if (b.age >= b.life) continue;
      alive = true;
      if (b.fast) { b.vx *= 1 - 1.6 * dt; b.vy = b.vy * (1 - 1.6 * dt) + 45 * dt; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const x = Math.round(b.x), y = Math.round(b.y);
      if (x > L + 3 && x < R - 3 && y > U + 3 && y < D - 3) continue;
      const left = 1 - b.age / b.life, shine = Math.floor(((b.age * 9 + b.beat) % 1) * 2);
      plus(x, y, Math.max(0, Math.min(b.size, Math.ceil(left * 4)) - shine), b.k);
    }
    if (alive || due < 200) requestAnimationFrame(frame);
    else c.remove();
  };
  requestAnimationFrame(frame);
}
