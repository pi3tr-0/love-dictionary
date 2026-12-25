// Helpers for drawing on a canvas with whole pixels.

// the ink color of every outline, and the shadow things cast on a table
export const K = '#1d0f1a', SHADOW = 'rgba(20,10,25,.35)';

// Everything is drawn with a pen: r a filled box, box one with cut corners and an ink outline, map rows of letters that
// pick their colors from pal, img a picture, cut a piece of one. x0 and y0 are where the pen starts counting from
export const pen = (g, x0 = 0, y0 = 0) => {
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x0 + x, y0 + y, w, h); };
  return {
    g,
    x0,
    y0,
    r,
    box: (x, y, w, h, c) => { r(x + 1, y, w - 2, h, K); r(x, y + 1, w, h - 2, K); r(x + 1, y + 1, w - 2, h - 2, c); },
    map: (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && r(x + i, y + j, 1, 1, pal[ch]))),
    img: (c, x, y) => g.drawImage(c, x0 + x, y0 + y),
    cut: (c, u, v, w, h, x, y) => g.drawImage(c, u, v, w, h, x0 + x, y0 + y, w, h),
  };
};
// the same pen, counting from dx, dy further on
export const shift = (p, dx, dy) => pen(p.g, p.x0 + dx, p.y0 + dy);
// a new canvas with something drawn on it
export const grid = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(pen(c.getContext('2d')));
  return c;
};

export const kept = {};
export const keep = (key, make) => (kept[key] ??= make());
export const line = (p, x0, y0, x1, y1, c) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) p.r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, c);
};
export const disc = (p, cx, cy, R, c) => {
  for (let y = -R; y <= R; y++) {
    const w = Math.floor(Math.sqrt(R * R - y * y + R * 0.6));
    p.r(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};
export const poly = (p, c, ...pts) => {
  const n = pts.length / 2, ys = pts.filter((_, i) => i % 2);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [];
    for (let i = 0; i < n; i++) {
      const x1 = pts[2 * i], y1 = pts[2 * i + 1], j = (i + 1) % n, x2 = pts[2 * j], y2 = pts[2 * j + 1], Y = y + 0.5;
      if (y1 <= Y != y2 <= Y) xs.push(x1 + ((Y - y1) * (x2 - x1)) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), z = Math.round(xs[i + 1]);
      if (z > a) p.r(a, y, z - a, 1, c);
    }
  }
};
// draws a part, then puts a one pixel ink line around it
export const part = (w, h, draw, ink = K) => {
  const c = grid(w, h, draw),
    a = c.getContext('2d').getImageData(0, 0, w, h).data,
    on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  return grid(w, h, (p) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.r(x, y, 1, 1, ink);
    p.g.drawImage(c, 0, 0);
  });
};
// always the same number between 0 and 1 for the same i and k, for things that only have to look random
export const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
