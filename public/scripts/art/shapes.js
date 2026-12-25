// Helpers for drawing on a canvas with whole pixels.

export const INK = '#1d0f1a';

export function grid(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // box with one-pixel cut corners and an ink outline
  const box = (x, y, w, h, col, line = INK) => { r(x + 1, y, w - 2, h, line); r(x, y + 1, w, h - 2, line); r(x + 1, y + 1, w - 2, h - 2, col); };
  const map = (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && r(x + i, y + j, 1, 1, pal[ch])));
  const img = (c, x, y) => g.drawImage(c, x, y);
  draw({ r, box, map, img, g });
  return c;
}

export const kept = {};
export const keep = (key, make) => (kept[key] ??= make());
export const K = INK;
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
export const shift = (p, dx, dy) => ({
  g: p.g,
  r: (x, y, ...a) => p.r(x + dx, y + dy, ...a),
  img: (c, x, y) => p.g.drawImage(c, x + dx, y + dy),
  box: (x, y, ...a) => p.box(x + dx, y + dy, ...a),
  map: (x, y, ...a) => p.map(x + dx, y + dy, ...a),
});
export const pen = (g) => ({
  r: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); },
  box(x, y, w, h, c) {
    this.r(x + 1, y, w - 2, h, K);
    this.r(x, y + 1, w, h - 2, K);
    this.r(x + 1, y + 1, w - 2, h - 2, c);
  },
  g,
});
