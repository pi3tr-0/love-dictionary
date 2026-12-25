// The slot machine. Drawn onto any canvas with its top left corner at x, y. It is 74 wide.
//   dome    height of the glass dome, 0 for the small machine
//   base    how much of the tray section shows, 0 to 24
//   reels   three { strip: [names], pos: pixels scrolled }
//   lever   0 up to 1 pulled
//   lit     which lights are on: a tick count, or "win"
//   balls   capsules in the dome, drop: { tier, y } in the tray, or { art, y } once it is open

import { INK } from './shapes.js';
import { capsule, symbol } from './sprites.js';

export const BODY_H = 47, PITCH = 15;
const machineTop = dome => dome ? dome + 4 : 14;
export function drawMachine(g, x0, y0, c, s) {
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x0 + x, y0 + y, w, h); };
  const box = (x, y, w, h, col) => { r(x + 1, y, w - 2, h, INK); r(x, y + 1, w, h - 2, INK); r(x + 1, y + 1, w - 2, h - 2, col); };
  const map = (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && r(x + i, y + j, 1, 1, pal[ch])));
  const clip = (x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x0 + x, y0 + y, w, h); g.clip(); fn(); g.restore(); };
  const [gold, goldD, goldL] = c.trim || ['#f6b52c', '#c47a14', '#ffe391'], { dome = 0, base = 0, lever = 0, lit = 0 } = s, top = machineTop(dome);
  const win = lit === 'win', blink = win ? Math.floor(s.t / 2) % 2 : Math.floor(lit / 6) % 2;
  if (dome) {
    box(20, 0, 20, 5, c.a); r(22, 1, 14, 1, c.l);
    r(12, 4, 36, 1, INK); r(9, 5, 42, 2, INK); r(7, 7, 46, 4, INK); r(6, 11, 48, dome - 6, INK);
    r(12, 5, 36, 2, '#dff4ff'); r(9, 7, 42, 4, '#dff4ff'); r(7, 11, 46, dome - 6, '#dff4ff');
    clip(7, 5, 46, dome, () => (s.balls || []).forEach(b => g.drawImage(capsule(b.t), x0 + Math.round(b.x - 5.5), y0 + Math.round(b.y - 5.5))));
    r(10, 11, 2, Math.min(14, dome - 8), '#fff'); r(12, 8, 3, 2, '#fff');
  } else {
    box(25, 0, 10, 8, blink ? goldL : gold); r(27, 1, 2, 6, '#fff'); r(32, 1, 2, 6, goldD); r(22, 7, 16, 3, INK); r(23, 8, 14, 1, '#8d8296');
    box(6, 9, 48, 7, c.a); r(8, 10, 44, 1, c.l);
  }
  box(2, top, 56, BODY_H + (base ? 2 : 0), c.a); r(4, top + 1, 52, 1, c.l); r(3, top + 3, 1, 40, c.l); r(54, top + 2, 3, 43, c.d);
  if (!base) r(4, top + 44, 53, 2, c.d);
  // sign: three hearts that take turns lighting up
  box(10, top + 3, 40, 10, gold); r(11, top + 4, 38, 1, goldL); r(11, top + 11, 38, 1, goldD);
  [17, 27, 37].forEach((x, i) => map(x, top + 6, ['RR.RR', 'RRRRR', '.RRR.', '..R..'], { R: (win ? blink : Math.floor(lit / 5) % 3 === i) ? '#fff6d8' : c.d }));
  // reels
  box(5, top + 15, 50, 28, gold); r(6, top + 16, 48, 1, goldL); r(6, top + 41, 48, 1, goldD);
  [8, 23, 38].forEach((x, i) => {
    const hot = win && s.hot?.includes(i) && blink;
    r(x - 1, top + 18, 15, 22, INK); r(x, top + 19, 13, 20, hot ? '#fff0a8' : '#fff');
    const { strip, pos } = s.reels[i], n = strip.length;
    clip(x, top + 19, 13, 20, () => {
      const first = Math.floor(pos / PITCH), off = Math.floor(pos - first * PITCH);
      for (let k = -1; k < 2; k++) g.drawImage(symbol(strip[(((first + k) % n) + n) % n]), x0 + x + 1, y0 + top + 23 + k * PITCH - off);
    });
    r(x, top + 19, 13, 2, '#cfc3d3'); r(x, top + 37, 13, 2, '#cfc3d3');
  });
  // tray section
  if (base) {
    const y = top + BODY_H - 1;
    clip(0, y, 60, base, () => {
      box(0, y, 60, 24, c.a); r(2, y + 1, 56, 1, c.l); r(1, y + 20, 58, 3, c.d); r(56, y + 2, 3, 18, c.d);
      box(17, y + 4, 26, 15, '#3a1c30'); r(18, y + 5, 24, 2, '#200d1a');
      if (s.drop) clip(18, y + 5, 24, 13, () => {
        const c = s.drop.art || capsule(s.drop.tier);
        g.drawImage(c, x0 + 30 - (c.width >> 1), y0 + y + Math.round(s.drop.y));
      });
      r(15, y + 18, 30, 3, INK); r(16, y + 19, 28, 1, gold);
      [5, 10].forEach((x, i) => { r(x, y + 8, 4, 4, INK); r(x + 1, y + 9, 2, 2, blink === i ? '#7bdc72' : '#ffcb2e'); });
      [47, 51].forEach(x => r(x, y + 7, 2, 8, INK));
    });
  }
  // lever: the knob slides down past the pivot
  const py = top + 28, ky = Math.round(top - 2 + lever * 50);
  box(57, top + 22, 9, 12, '#a9a3b8'); r(59, top + 23, 5, 1, '#e2deea'); r(58, top + 31, 7, 2, '#6f6884');
  const y1 = Math.min(py, ky), h = Math.abs(ky - py) + 2;
  r(66, y1, 4, h, INK); r(67, y1, 2, h, '#5b5468'); r(62, py - 1, 8, 4, INK); r(63, py, 6, 2, '#5b5468');
  map(63, ky - 4, ['...KKKK...', '.KKRRRRKK.', '.KRWRRRRK.', 'KRWRRRRRDK', 'KRRRRRRRDK', 'KRRRRRRRDK', '.KRRRRDDK.', '.KKRDDDKK.', '...KKKK...'], { K: INK, R: '#ee3a50', W: '#ffc9d2', D: '#a81a30' });
}
// the machine's yellow and cream colors
export const PALE = { a: '#f4d35e', d: '#c79a26', l: '#fff2ad', trim: ['#fdf6dc', '#cdb98a', '#ffffff'] };
