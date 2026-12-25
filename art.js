// Every scene of the How to Lose a Guy look, drawn in code. sprites.js holds the machine and icons.
// "now" is the clock in seconds that all the movement follows; game.js moves it on.

// ---------- Clock, drawing helpers and the bridge ----------
// Animation clock in seconds. Every movement repeats within LOOP, so the scenes loop without a jump
let now = 0;
const LOOP = 16;
const wave = (period, phase = 0) => Math.sin((now / period + phase) * 2 * Math.PI);
const step = (period, n, phase = 0) => Math.floor(((((now / period + phase) % 1) + 1) % 1) * n + 1e-6) % n;
const kept = {};
const keep = (key, make) => (kept[key] ??= make());
// mouth flap for someone talking: open or shut, uneven like speech
const talk = (seed = 0) => '1011010110010110'[(step(2, 16) + seed * 5) % 16] == '1';
// a double blink, then a single one, every few seconds
const blink = (phase = 0) => [0, 2, 16].includes(step(16 / 3, 32, phase));
const K = INK;
const line = (p, x0, y0, x1, y1, c) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) p.r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, c);
};
const disc = (p, cx, cy, R, c) => {
  for (let y = -R; y <= R; y++) {
    const w = Math.floor(Math.sqrt(R * R - y * y + R * 0.6));
    p.r(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};
const gem = (p, x, y, c, l, d) =>
  p.map(
    x,
    y,
    [
      '...KKKKKKK...',
      '..KLLCCCCDK..',
      '.KLLCCCCCDDK.',
      'KKKKKKKKKKKKK',
      'KLCCKCCCKCDDK',
      '.KLCCKCKCDDK.',
      '..KLCCKCDDK..',
      '...KLCCDDK...',
      '....KLCDK....',
      '.....KDK.....',
      '......K......',
    ],
    { K, C: c, L: l, D: d },
  );
const fern = (p, x, y, shake = 0) => {
  [
    [-13, -12],
    [-9, -22],
    [-3, -27],
    [4, -26],
    [10, -20],
    [13, -10],
  ].forEach(([dx, dy], i) => {
    for (const [o, c] of [
      [1, '#1f5c33'],
      [0, i % 2 ? '#58b368' : '#3c944e'],
    ])
      for (let k = 0; k <= 1; k += 0.04) {
        const X = x + dx * k + 2.4 * k * k * (wave(4, i * 0.05) + shake),
          Y = y + dy * Math.sin(k * 1.9) + k * k * 8;
        p.r(Math.round(X) - 1, Math.round(Y) + o, 3, 1, c);
        if (Math.round(k * 25) % 3 == 0) p.r(Math.round(X) - 3, Math.round(Y) + 1 + o, 7, 1, c);
      }
  });
  p.box(x - 8, y, 17, 5, '#e0894f');
  p.box(x - 6, y + 4, 13, 12, '#c96f3b');
  p.r(x + 3, y + 5, 3, 10, '#96491f');
};
// A guy on a motorcycle chases the taxi across the bridge, over and over
const chase = (p, span = 160) => {
  const x0 = Math.round(now * 30) % span,
    gap = 22 + Math.round(4 * wave(8 / 3)),
    spin = step(0.4, 2);
  for (const o of [-span, 0, span]) {
    const x = x0 + o,
      b = x - gap;
    p.map(
      x,
      85,
      [
        '....KKKKKKK....',
        '...KWWKWWWKK...',
        '..KWWWKWWWWKK..',
        'KKYYYYYYYYYYYKK',
        'RYYYKYKYKYYYYYL',
        'KYYYYYYYYYYYYYK',
        'KKKDKKKKKKKDKKK',
        '..KKK.....KKK..',
      ],
      { K, W: '#dff4ff', Y: '#ffc81f', R: '#e0523a', L: '#fff6cf', D: spin ? '#888' : '#ddd' },
    );
    p.map(
      b,
      82 - (step(0.8, 4) == 1),
      [
        '...........KK...',
        '..........KKWK..',
        '..KKKKKKKKKRKK..',
        '.KBBBBKRRRRRK...',
        '..KKKKRRRRRKK...',
        '.KKKKKSSSSKKKKK.',
        'KKKKKKSSSSKKKKKK',
        spin ? 'KKSKKKKSSKKKSKKK' : 'KKKSKKKSSKKKKSKK',
        spin ? 'KKKSKKKKKKKKKSKK' : 'KKSKKKKKKKKKSKKK',
        'KKKKKK....KKKKKK',
        '.KKKK......KKKK.',
      ],
      { K, R: '#e8344c', W: '#ffe9a8', S: '#c9d2e6', B: '#6b4a3a' },
    );
    p.map(
      b + 2,
      75 - (step(0.8, 4) == 1),
      [
        '....KKKK....',
        '...KHHHHK...',
        '...KHHSSK...',
        '...KHSeSK...',
        '....KSSK....',
        '...KJJJKK...',
        '..KJJJJJJKK.',
        '..KJJJKJJSSK',
        '..KNNNNKKKK.',
        '...KNNNNK...',
        '....KKNNK...',
        '......KFFK..',
      ],
      { K, H: '#5a3a26', S: '#f3c6a0', e: blink(0.2) ? '#d99f78' : K, J: '#7a4a2e', N: '#3f5f96', F: '#2a1d1f' },
    );
    if (step(0.4, 2)) p.r(b - 3, 90, 2, 1, '#e9eef5');
    else p.r(b - 5, 88, 2, 2, '#e9eef5');
  }
};
// Stack of magazines, with the how-to issue on top. open goes from 0, shut, to 1, its cover all the way over
const mags = (p, open = 0) => {
  [
    [2, 177, '#6fc3df'],
    [4, 173, '#f7a6c0'],
    [1, 169, '#ffd45e'],
  ].forEach(([x, y, c]) => {
    p.box(x, y, 25, 6, '#fffdf5');
    p.r(x + 1, y + 1, 23, 2, c);
    p.r(x + 1, y + 4, 23, 1, '#d8cfc0');
  });
  const cover = keep('issue', () =>
    grid(21, 27, (q) => {
      q.box(0, 0, 21, 27, '#d9455f');
      q.r(1, 1, 19, 6, '#fff');
      q.r(3, 3, 3, 2, '#d9455f');
      q.r(7, 3, 3, 2, '#d9455f');
      q.r(11, 3, 3, 2, '#d9455f');
      q.r(15, 3, 3, 2, '#d9455f');
      // big "10" on the cover, and a cracked heart
      q.map(3, 9, ['.##..###.', '###..#.#.', '.##..#.#.', '.##..#.#.', '.##..#.#.', '####.###.'], { '#': '#ffe28a' });
      q.map(12, 17, ['WW.WW', 'WWKWW', '.WKW.', '..W..'], { W: '#fff', K: '#7a1f33' });
      q.r(3, 18, 7, 1, '#ffc2cc');
      q.r(3, 21, 6, 1, '#ffc2cc');
      q.r(3, 24, 8, 1, '#ffc2cc');
    }),
  );
  if (open <= 0) return p.img(cover, 3, 143);
  // the first page, then the cover swinging over to the left
  p.box(3, 143, 21, 27, '#fffdf5');
  p.r(7, 146, 13, 2, '#d9455f');
  p.box(7, 150, 13, 9, '#8fd0f2');
  p.map(11, 152, ['R.R', 'RRR', '.R.'], { R: '#d9455f' });
  for (const [y, n] of [
    [161, 13],
    [163, 10],
    [165, 12],
  ])
    p.r(7, y, n, 1, '#b9ab8a');
  const c = Math.cos(open * 2.55),
    s = Math.sin(open * 2.55),
    n = Math.max(1, Math.round(Math.abs(c) * 20));
  for (let j = 0; j <= n; j++) {
    const at = 3 + (c > 0 ? j : -j),
      y = 143 - Math.round((j / n) * s * 4);
    const strip = Math.round((j / n) * 20);
    if (c > 0) p.img(keep('issue' + strip, () => grid(1, 27, (q) => q.g.drawImage(cover, -strip, 0))), at, y);
    else {
      p.r(at, y, 1, 27, K);
      if (j && j < n) p.r(at, y + 1, 1, 25, '#f1e6cc');
      if (j > 2 && j < n - 2) for (const o of [6, 10, 14, 18]) p.r(at, y + o, 1, 1, '#b9ab8a');
    }
  }
};
// Small pixel lettering
const F3 = {
  ' ': ['.', '.', '.', '.', '.'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  E: ['###', '#..', '##.', '#..', '###'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  C: ['###', '#..', '#..', '#..', '###'],
  B: ['##.', '#.#', '##.', '#.#', '###'],
  I: ['#', '#', '#', '#', '#'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  '?': ['###', '..#', '.#.', '...', '.#.'],
  '.': ['.', '.', '.', '.', '#'],
};
const tw = (t, k = 1, gap = 1) => [...t].reduce((n, c) => n + F3[c][0].length * k + gap, -gap);
const text = (p, x, y, t, c, k = 1, gap = 1) => {
  for (const ch of t) {
    F3[ch].forEach((row, j) => [...row].forEach((v, i) => v == '#' && p.r(x + i * k, y + j * k, k, k, c)));
    x += F3[ch][0].length * k + gap;
  }
};
// Chinese Crested puppy: big ears with long wisps, a white crest, bare pink-grey body, tufted feet and tail
// t: seconds since it was petted. It wags fast, hops a little and shuts its eyes, happy
const crested = (p, x, y, t) => {
  const glad = t !== undefined,
    up = glad ? Math.floor(t * 12) % 2 : step(0.8, 2);
  if (glad) y -= Math.abs(Math.round(Math.sin(t * 13)));
  p.map(
    x,
    y,
    [
      '.KK....KKKK....KK.',
      'KWWK.KKWWWWKK.KWWK',
      'KWPWKWWWWWWWWKWPWK',
      'KWPPWWWWWWWWWWPPWK',
      'KWWPKWWGWWGWWKPWWK',
      'KWGKSSWWWWWWSSKGWK',
      'KWGKSwKSWWSwKSKGWK',
      '.KKKSKKSSSSKKSKKK.',
      '...KSSSSKKSSSSK...',
      '...KDSSSKKSSSDK...',
      '....KDSSMMSSDK....',
      '.....KRRRRRRK.....',
      '....KBBBYYBBBK....',
      '....KbbbbbbbbK....',
      '...KBBBBBBBBBBK...',
      '...KbbbbbbbbbbK...',
      '...KDSSDSSDSSDDK..',
      '...KWWWKSSKWWWK...',
      '..KWWGWKKKKWGWWK..',
      '..KKKKKK..KKKKKK..',
    ],
    {
      K,
      W: '#fffaf0',
      G: '#d9cdbf',
      S: '#d9a79a',
      D: '#b27f78',
      P: '#f2b3ad',
      w: '#fff',
      M: '#c8566a',
      B: '#4f86c6',
      b: '#7fb0e4',
      R: '#d9455f',
      Y: '#ffd45e',
    },
  );
  if (glad)
    for (const o of [4, 10]) {
      p.r(x + o, y + 6, 4, 2, '#d9a79a');
      p.r(x + o + 1, y + 6, 2, 1, K);
      p.r(x + o, y + 7, 1, 1, K);
      p.r(x + o + 3, y + 7, 1, 1, K);
    }
  if (glad) p.r(x + 8, y + 10, 2, 3, '#ee6a80');
  p.map(x + 14, y + 12 - up, up ? ['.KK.', 'KWWK', 'KWGK', 'KWK.', 'KK..'] : ['..KK', '.KWWK', 'KWGK', 'KWK.'], { K, W: '#fffaf0', G: '#d9cdbf' });
};

// ---------- The home screen ----------
// The home screen for How to Lose a Guy: the evening he picks her up, seen from behind a table
// with her open magazine on it. Works at any size; b is the top edge of the table.
const poly = (p, c, ...pts) => {
  const n = pts.length / 2,
    ys = pts.filter((_, i) => i % 2);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [];
    for (let i = 0; i < n; i++) {
      const x1 = pts[2 * i],
        y1 = pts[2 * i + 1],
        j = (i + 1) % n,
        x2 = pts[2 * j],
        y2 = pts[2 * j + 1],
        Y = y + 0.5;
      if (y1 <= Y != y2 <= Y) xs.push(x1 + ((Y - y1) * (x2 - x1)) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]),
        z = Math.round(xs[i + 1]);
      if (z > a) p.r(a, y, z - a, 1, c);
    }
  }
};
const oval = (p, c, cx, cy, rx, ry) => {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)))));
    if (w > 0) p.r(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};
// draws a part, then puts a one pixel ink line around it
const part = (w, h, draw, ink = K) => {
  const c = grid(w, h, draw),
    a = c.getContext('2d').getImageData(0, 0, w, h).data,
    on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  return grid(w, h, (p) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.r(x, y, 1, 1, ink);
    p.g.drawImage(c, 0, 0);
  });
};
const stack = (w, h, ...parts) => grid(w, h, (p) => parts.forEach((d) => p.g.drawImage(part(w, h, d), 0, 0)));
// ---- light and form: shapes are treated as rounded solids and lit, then cut to a few flat tones ----
const RAMP = {
  skin: ['#b97a5c', '#dba07e', '#efbf9c', '#f9d5b7', '#ffe7d0'],
  tan: ['#9c5f40', '#c08259', '#dba077', '#ecb88e', '#f7cca6'],
  satin: ['#c9a038', '#e3c552', '#f4df78', '#fbec9a'],
  suit: ['#13152a', '#1b1e36', '#252943', '#313757', '#434b72'],
  lapel: ['#1a1d35', '#252a47', '#323859', '#414970', '#525b86'],
  shirt: ['#a9b3d2', '#cdd5ea', '#e8edf8', '#ffffff', '#ffffff'],
  blonde: ['#8f5f24', '#bd8936', '#e0b052', '#f2cd76', '#fce6a4', '#fff7d6'],
  brown: ['#33190f', '#4d2a19', '#6b4027', '#895838', '#a97550'],
};
const LINE = {
  skin: '#7a4334',
  tan: '#5f3322',
  satin: '#7d5a1a',
  suit: '#0c0d1c',
  lapel: '#10122a',
  shirt: '#6d76a0',
  blonde: '#6f4518',
  brown: '#24110a',
};
// whole figures can be drawn lower down by setting this while they are drawn
let sink = 0;
const sunk = (f) => (p) => {
  p.g.save();
  p.g.translate(0, sink);
  f(p);
  p.g.restore();
};
const unit = (x, y, z) => {
  const n = Math.hypot(x, y, z);
  return [x / n, y / n, z / n];
};
const toneAt = (ramp, l) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
// lights a height map. mask(p) draws the shape, R is how round its edges are, more(x,y) adds bumps and folds
const solid = (w, h, kind, mask, { R = 8, light = [-0.5, -0.6, 0.7], more = () => 0, flat = 1, lift = 0 } = {}) =>
  part(
    w,
    h,
    (p) => {
      const m = grid(w, h, sunk(mask)).getContext('2d').getImageData(0, 0, w, h).data,
        on = (x, y) => y >= h || (x >= 0 && y >= 0 && x < w && m[(y * w + x) * 4 + 3] > 0);
      let H = new Float32Array(w * h);
      const L = unit(...light);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (on(x, y)) {
            let d = R;
            for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b < d * d && !on(x + a, y + b)) d = Math.hypot(a, b);
            H[y * w + x] = Math.sqrt(Math.max(0, R * R - (R - d) * (R - d))) * flat;
          }
      for (let k = 0; k < 3; k++) {
        const G = H.slice();
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (on(x, y)) {
              let t = 0,
                n = 0;
              for (let b = -1; b <= 1; b++)
                for (let a = -1; a <= 1; a++)
                  if (on(x + a, y + b) && y + b < h) {
                    t += G[(y + b) * w + x + a];
                    n++;
                  }
              H[y * w + x] = t / n;
            }
      }
      const at = (x, y) => (on(x, y) && y < h ? H[y * w + x] : 0) + more(x, y - sink);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (on(x, y)) {
            const X =
                on(x - 1, y) && on(x + 1, y) ? (at(x + 1, y) - at(x - 1, y)) / 2 : on(x + 1, y) ? at(x + 1, y) - at(x, y) : at(x, y) - at(x - 1, y),
              yy = y + 1 < h && on(x, y + 1),
              Y = on(x, y - 1) && yy ? (at(x, y + 1) - at(x, y - 1)) / 2 : yy ? at(x, y + 1) - at(x, y) : on(x, y - 1) ? at(x, y) - at(x, y - 1) : 0;
            const N = unit(-X, -Y, 1),
              l = N[0] * L[0] + N[1] * L[1] + N[2] * L[2];
            p.r(x, y, 1, 1, toneAt(RAMP[kind], Math.max(0, l) * 0.98 + lift));
          }
    },
    LINE[kind],
  );
// a soft round bump, used for more()
const bump = (x, y, cx, cy, sx, sy, a) => a * Math.exp(-((x - cx) ** 2 / (2 * sx * sx) + (y - cy) ** 2 / (2 * sy * sy)));
// a crease running from one point to another, fading at both ends
const crease = (x, y, x0, y0, x1, y1, wide, a) => {
  const dx = x1 - x0,
    dy = y1 - y0,
    k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy);
  if (k < 0 || k > 1) return 0;
  const q = Math.abs((x - x0) * dy - (y - y0) * dx) / Math.hypot(dx, dy);
  return -a * Math.sin(k * Math.PI) * Math.exp((-q * q) / (2 * wide * wide));
};
// a limb or a lock of hair along a curve, with its own width at each point
const spline = (pts, n = 14) => {
  const o = [],
    P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (j) =>
          0.5 *
          (2 * P(i)[j] +
            (P(i + 1)[j] - P(i - 1)[j]) * t +
            (2 * P(i - 1)[j] - 5 * P(i)[j] + 4 * P(i + 1)[j] - P(i + 2)[j]) * t * t +
            (3 * P(i)[j] - P(i - 1)[j] - 3 * P(i + 1)[j] + P(i + 2)[j]) * t * t * t);
      o.push([f(0), f(1), f(2)]);
    }
  o.push(P(pts.length - 1));
  return o;
};
const tubeMask = (pts) => (p) =>
  spline(pts).forEach(([x, y, r]) => {
    for (let b = -Math.ceil(r); b <= r; b++)
      for (let a = -Math.ceil(r); a <= r; a++) if (a * a + b * b <= r * r) p.r(Math.round(x + a), Math.round(y + b), 1, 1, '#000');
  });
const lock = (w, h, kind, pts, { light = [-0.5, -0.6, 0.7], shine = 0.35, strands = 3 } = {}) =>
  part(
    w,
    h,
    (p) => {
      const S = spline(pts),
        L = unit(...light),
        m = grid(w, h, sunk(tubeMask(pts)))
          .getContext('2d')
          .getImageData(0, 0, w, h).data;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (m[(y * w + x) * 4 + 3]) {
            let best = 1e9,
              k = 0;
            S.forEach(([a, b], i) => {
              const d = (x - a) ** 2 + (y - sink - b) ** 2;
              if (d < best) {
                best = d;
                k = i;
              }
            });
            const A = S[Math.max(0, k - 1)],
              B = S[Math.min(S.length - 1, k + 1)],
              tx = B[0] - A[0],
              ty = B[1] - A[1],
              n = Math.hypot(tx, ty) || 1,
              r = Math.max(1, S[k][2]),
              s = Math.max(-1, Math.min(1, ((x - S[k][0]) * ty - (y - sink - S[k][1]) * tx) / n / r));
            const N = unit((ty / n) * s, (-tx / n) * s, Math.sqrt(1.05 - s * s)),
              l = Math.max(0, N[0] * L[0] + N[1] * L[1] + N[2] * L[2]),
              t = k / (S.length - 1);
            p.r(
              x,
              y,
              1,
              1,
              toneAt(
                RAMP[kind],
                l * 0.72 + 0.1 + 0.07 * Math.sin(s * Math.PI * strands + t * 3) + 0.2 * Math.exp(-(((t - shine) / 0.13) ** 2)) * (1 - s * s),
              ),
            );
          }
    },
    LINE[kind],
  );
const layers = (w, h, ...list) => grid(w, h, (p) => list.forEach((c) => p.g.drawImage(typeof c == 'function' ? grid(w, h, sunk(c)) : c, 0, 0)));
// ---- Ben and Andie arm in arm, looking at each other, lit by the lantern above and between them ----
const TO_HIM = [-0.55, -0.55, 0.7];
const TO_HER = [0.5, -0.6, 0.7];
const andie = () => {
  const w = 132,
    h = 140,
    o = { light: TO_HIM },
    hair = (pts, q) => lock(w, h, 'blonde', pts, { light: TO_HIM, ...q });
  return layers(
    w,
    h,
    // a small low bun
    hair(
      [
        [104, 31, 2.4],
        [108.5, 28.5, 3.2],
        [112, 33, 3.2],
        [109.5, 38, 3],
        [105, 37, 2.4],
      ],
      { shine: 0.35, strands: 2 },
    ),
    solid(w, h, 'blonde', (p) => oval(p, '#000', 96, 20, 11.5, 14), { R: 12, light: TO_HIM }),
    // shoulders, neck and arms are one piece, so no line cuts across her shoulder
    solid(
      w,
      h,
      'skin',
      (p) => {
        poly(p, '#000', 90, 36, 101, 36, 101, 45, 103, 49, 108, 52, 113, 55, 112, 72, 97, 82, 81, 72, 79, 56, 83, 53, 89, 50, 91, 46);
        tubeMask([
          [111, 58, 4.8],
          [114.5, 67, 4.5],
          [116, 76, 3.7],
          [117, 83, 3.6],
          [118, 90, 3.6],
          [119.5, 99, 2.9],
          [120, 106, 2.2],
          [120.5, 111, 2.7],
          [120, 116, 2.3],
          [119, 121, 1.3],
        ])(p);
        tubeMask([
          [118.5, 109, 1.6],
          [116.5, 113, 1.4],
          [116.3, 116, 1],
        ])(p);
        tubeMask([
          [81, 59, 4.5],
          [78, 70, 4.2],
          [77, 81, 3.4],
        ])(p);
      },
      // shoulder cap, the inner elbow, collarbones, and a line between the fingers
      {
        R: 6,
        light: TO_HIM,
        lift: 0.1,
        more: (x, y) =>
          bump(x, y, 112, 60, 3, 4, 1) +
          crease(x, y, 113.5, 83, 118.5, 81.5, 0.9, 1) +
          bump(x, y, 117, 91, 2, 5, 0.7) +
          crease(x, y, 83, 57, 93, 59, 0.9, 0.9) +
          crease(x, y, 100, 59, 110, 57, 0.9, 0.9) +
          crease(x, y, 96, 54, 96, 60, 1, 0.6) +
          crease(x, y, 120.5, 112, 119.5, 121, 0.6, 0.7),
      },
    ),
    (p) => {
      poly(p, '#dba07e', 92, 42, 101, 38, 101, 45, 95, 48);
      poly(p, '#b97a5c', 97, 40, 101, 38, 101, 42);
    }, // shadow under her chin
    // gown: plain satin, lit on the bust and hip, with two soft folds falling from the waist
    solid(w, h, 'satin', (p) => poly(p, '#000', 84, 100, 108, 100, 112, 106, 115, 116, 118, 128, 120, 140, 77, 140, 77, 128, 79, 116, 81, 106), {
      ...o,
      R: 12,
      lift: 0.02,
      more: (x, y) => bump(x, y, 90, 120, 7, 14, 3) + crease(x, y, 106, 102, 98, 150, 2, 2.2) + crease(x, y, 109, 103, 112, 150, 1.8, 1.6),
    }),
    solid(
      w,
      h,
      'satin',
      (p) =>
        poly(
          p,
          '#000',
          79,
          56,
          83,
          54,
          87,
          63,
          96,
          76,
          105,
          63,
          109,
          54,
          113,
          56,
          110,
          66,
          112,
          76,
          110,
          86,
          107,
          93,
          108,
          101,
          84,
          101,
          85,
          93,
          82,
          85,
          80,
          76,
          82,
          66,
        ),
      { ...o, R: 9, lift: 0.06, more: (x, y) => bump(x, y, 88, 78, 5.5, 5.5, 2.6) + bump(x, y, 104, 78, 5.5, 5.5, 2.4) },
    ),
    (p) => {
      for (const [a, b, c, d] of [
        [81, 55, 85, 63],
        [85, 63, 96, 77],
        [111, 55, 107, 63],
        [107, 63, 96, 77],
      ]) {
        line(p, a, b, c, d, '#fffbdd');
        line(p, a, b + 2, c, d + 2, '#c9a038');
      }
    }, // folded neckline
    solid(w, h, 'satin', (p) => poly(p, '#000', 84, 97, 108, 97, 109, 103, 83, 103), {
      ...o,
      R: 3,
      lift: 0.05,
      more: (x, y) => -Math.pow((x - 95) / 12, 2) * 4.5,
    }),
    // face turned toward him: the far brow, a dip at the eye, a full cheek, then a small chin and a soft jaw up to the ear
    solid(
      w,
      h,
      'skin',
      (p) =>
        poly(
          p,
          '#000',
          84,
          10,
          96,
          8,
          103,
          14,
          105,
          24,
          103.5,
          31,
          100,
          37,
          95,
          41,
          90,
          43,
          87,
          42.5,
          84.5,
          39,
          83,
          35,
          81,
          31,
          81,
          28,
          82.4,
          24,
          81,
          20,
          82,
          14,
        ),
      {
        R: 9,
        flat: 0.5,
        light: TO_HIM,
        lift: 0.17,
        more: (x, y) => bump(x, y, 84.5, 31, 2.6, 2.6, 0.8) + bump(x, y, 95, 31, 4, 3.4, 1.1) + bump(x, y, 88.5, 40.5, 2.4, 1.8, 0.7),
      },
    ),
    solid(w, h, 'skin', (p) => oval(p, '#000', 103, 29, 2.2, 3.6), { R: 3, light: TO_HIM, lift: 0.02 }),
    (p) => {
      p.r(103, 28, 1, 3, '#b97a5c');
      p.r(103, 33, 1, 1, '#fff');
      p.r(103, 34, 1, 3, '#cfe4ff');
    },
    // hair: lifted off the forehead and swept back over the crown into the bun, one rounded lock beside the next
    hair(
      [
        [92, 6, 3],
        [99, 5.5, 4.2],
        [105.5, 11, 4.8],
        [108, 19, 4.4],
        [106.5, 28, 3],
      ],
      { shine: 0.36, strands: 2 },
    ),
    hair(
      [
        [89, 6.5, 3],
        [96, 8, 3.8],
        [102, 13.5, 3.8],
        [104.5, 21, 3.4],
        [105, 29, 2.4],
      ],
      { shine: 0.36, strands: 2 },
    ),
    hair(
      [
        [91, 6.5, 2.8],
        [85.5, 7.5, 3.3],
        [81.5, 12, 2.8],
        [80.5, 18, 2],
        [81, 23, 1.1],
      ],
      { shine: 0.34, strands: 2 },
    ),
    // loose strands
    hair(
      [
        [100.5, 18, 1.4],
        [101, 26, 1.4],
        [99.5, 33, 1.1],
        [100.5, 39, 0.7],
      ],
      { shine: 0.4, strands: 1 },
    ),
    hair(
      [
        [80.5, 18, 1.3],
        [79.3, 26, 1.1],
        [80, 33, 0.6],
      ],
      { shine: 0.4, strands: 1 },
    ),
  );
};
const ben = () => {
  const w = 132,
    h = 140,
    o = { light: TO_HER },
    arm = (pts, more) => solid(w, h, 'suit', tubeMask(pts), { light: TO_HER, R: 7, more, lift: 0.04 });
  const curl = (x, y, r) =>
    solid(w, h, 'brown', (p) => oval(p, '#000', x, y, r, r), {
      R: r + 1,
      light: [0.3, -0.7, 0.65],
      more: (a, b) => 0.45 * Math.sin(Math.atan2(b - y, a - x) * 2 + Math.hypot(a - x, b - y) * 1.6),
    });
  return layers(
    w,
    h,
    solid(w, h, 'tan', (p) => poly(p, '#000', 12, 121, 18, 121, 19.5, 128, 18, 134, 15, 137, 12, 135, 10.5, 129), { ...o, R: 4, lift: 0.1 }),
    (p) => {
      line(p, 14, 130, 14, 135, '#9c5f40');
      line(p, 16, 130, 16, 135, '#c08259');
    },
    solid(w, h, 'shirt', (p) => poly(p, '#000', 10, 118, 20, 118, 20, 123, 10, 123), { ...o, R: 4 }),
    arm(
      [
        [17, 63, 6.4],
        [13.5, 74, 6.2],
        [12.5, 88, 5.6],
        [13.5, 102, 5.2],
        [15, 117, 4.8],
      ],
      (x, y) => crease(x, y, 18, 86, 9, 91, 1.1, 1.6) + crease(x, y, 18, 92, 9, 95, 1.1, 1.3) + crease(x, y, 20, 70, 14, 82, 1.2, 1),
    ),
    (p) => {
      for (const y of [112, 115]) p.r(17, y, 2, 1, '#c9d2e6');
    },
    // jacket: chest, narrow waist, and pulls that gather at the buttoned front
    solid(
      w,
      h,
      'suit',
      (p) =>
        poly(
          p,
          '#000',
          31,
          51,
          49,
          51,
          59,
          54,
          65,
          60,
          64,
          76,
          60,
          91,
          58,
          104,
          61,
          120,
          63,
          140,
          19,
          140,
          20,
          120,
          23,
          104,
          21,
          91,
          17,
          76,
          16,
          60,
          22,
          54,
        ),
      {
        ...o,
        R: 12,
        lift: 0.05,
        more: (x, y) =>
          bump(x, y, 28, 74, 6, 8, 2) +
          bump(x, y, 54, 74, 6, 8, 2) +
          crease(x, y, 41, 99, 26, 92, 1.2, 1.3) +
          crease(x, y, 41, 99, 56, 93, 1.2, 1.3) +
          crease(x, y, 40, 103, 26, 108, 1.2, 1.1) +
          crease(x, y, 42, 103, 56, 109, 1.2, 1.1),
      },
    ),
    (p) => {
      line(p, 41, 98, 43, 120, '#0c0d1c');
      line(p, 43, 120, 48, 139, '#0c0d1c');
      line(p, 24, 119, 33, 121, '#0c0d1c');
      line(p, 24, 118, 33, 120, '#434b72');
    },
    solid(w, h, 'shirt', (p) => poly(p, '#000', 31, 49, 49, 49, 50, 56, 41, 95, 39, 95, 29, 56), { ...o, R: 8, lift: 0.12 }),
    part(w, h, (p) => {
      poly(p, '#141627', 37, 57, 44, 57, 43, 62, 45, 85, 41, 93, 37, 85, 39, 62);
      line(p, 40, 64, 40, 86, '#39405f');
      line(p, 38, 60, 43, 58, '#39405f');
    }),
    solid(w, h, 'lapel', (p) => poly(p, '#000', 31, 51, 34, 58, 32, 68, 40, 95, 37, 97, 22, 75, 25, 70, 20, 66, 23, 55), { ...o, R: 5, lift: 0.02 }),
    solid(w, h, 'lapel', (p) => poly(p, '#000', 49, 51, 47, 58, 49, 68, 40, 95, 43, 98, 59, 75, 56, 70, 61, 66, 57, 55), { ...o, R: 5, lift: 0.02 }),
    (p) => {
      for (const y of [98, 108, 118]) {
        p.r(40, y, 3, 3, '#0c0d1c');
        p.r(40, y, 2, 2, '#aab2d6');
      }
      p.r(52, 73, 6, 1, '#fff');
      p.r(53, 72, 4, 1, '#fff');
    },
    solid(w, h, 'tan', (p) => poly(p, '#000', 32, 36, 48, 40, 49, 46, 51, 51, 42, 58, 31, 52, 33, 46), {
      ...o,
      R: 7,
      lift: 0.06,
      more: (x, y) => crease(x, y, 36, 38, 43, 56, 1.1, 1.3),
    }),
    (p) => poly(p, '#c08259', 42, 43, 50, 43, 49, 47, 44, 49),
    solid(w, h, 'shirt', (p) => poly(p, '#000', 30, 46, 33, 50, 41, 58, 35, 63, 27, 54), { ...o, R: 3, lift: 0.1 }),
    solid(w, h, 'shirt', (p) => poly(p, '#000', 51, 47, 49, 51, 43, 58, 49, 63, 54, 53), { ...o, R: 3, lift: 0.1 }),
    // head side-on: brow, straight nose, lips, a firm chin and jaw
    solid(
      w,
      h,
      'tan',
      (p) =>
        poly(
          p,
          '#000',
          34,
          12,
          48,
          8,
          53,
          11,
          55,
          15,
          56.4,
          19,
          55.6,
          22,
          57,
          25,
          59.8,
          28.4,
          59.4,
          30.2,
          56.6,
          31.4,
          57.4,
          33.4,
          56.6,
          35,
          57.2,
          37,
          55.8,
          38.8,
          56.8,
          41,
          56,
          43.4,
          53,
          45,
          48,
          43.6,
          43,
          40,
          39.5,
          36,
          36,
          30,
        ),
      {
        ...o,
        R: 10,
        flat: 0.5,
        lift: 0.14,
        more: (x, y) => bump(x, y, 49, 30, 3.6, 3, 1) + bump(x, y, 54, 42, 2.4, 2, 0.7) + bump(x, y, 43, 37, 3, 3, 0.5),
      },
    ),
    curl(30, 33, 4),
    curl(33, 37, 3),
    curl(29, 26, 5),
    curl(28, 19, 5),
    curl(36, 24, 5),
    curl(31, 13, 5),
    curl(35, 17, 5),
    curl(37, 9, 5),
    curl(43, 7, 5),
    curl(42, 12, 4),
    curl(49, 8, 4),
    curl(47, 11, 3),
    solid(w, h, 'tan', (p) => oval(p, '#000', 40, 28.5, 2.8, 4), { ...o, R: 3, lift: 0.05 }),
    (p) => {
      p.r(40, 26, 2, 1, '#9c5f40');
      p.r(39, 27, 1, 4, '#9c5f40');
      p.r(40, 29, 1, 1, '#c08259');
      p.r(38, 34, 2, 2, '#4d2a19');
    },
    // his hand, cuff and bent sleeve
    solid(w, h, 'tan', (p) => poly(p, '#000', 59, 99, 59, 109, 53, 110.5, 48, 109, 46, 106, 46, 102, 49, 99, 54, 98), { ...o, R: 5, lift: 0.08 }),
    (p) => {
      for (const [a, b, c, d] of [
        [47, 102, 52, 103],
        [46, 105, 52, 106],
        [48, 108, 53, 108],
      ])
        line(p, a, b, c, d, '#9c5f40');
    },
    solid(w, h, 'shirt', (p) => poly(p, '#000', 58, 98, 62, 98, 62, 110, 58, 110), { ...o, R: 4, lift: 0.08 }),
    arm(
      [
        [63, 62, 6.6],
        [68, 74, 6.6],
        [72, 87, 6.2],
        [73.5, 98, 6.2],
        [69, 104, 6],
        [62.5, 104, 5.6],
      ],
      (x, y) =>
        crease(x, y, 64, 92, 76, 97, 1.1, 1.8) +
        crease(x, y, 66, 97, 74, 106, 1.1, 1.6) +
        crease(x, y, 66, 89, 77, 90, 1, 1.2) +
        crease(x, y, 60, 70, 68, 80, 1.2, 1),
    ),
  );
};
// a small hand-tied bouquet: white roses, little blossoms, leaves, and twine round the stems
const ROSE = [
  '....KKKKK....',
  '..KKWWWWWKK..',
  '.KWWkkkkkWWK.',
  'KWWkWWWWWkWSK',
  'KWkWWkkkWkWSK',
  'KWkWkWWkWkWSK',
  'KWkWWkkWWkSWK',
  'KWWkWWWWkWkWK',
  'KSWWkkkkWkSWK',
  '.KSWWWWWkSWK.',
  '..KKSWSSSKK..',
  '....KKKKK....',
];
const BUD = ['..KKKKK..', '.KWWWWWK.', 'KWWkkWSWK', 'KWkWWkSWK', 'KWSkkWkWK', 'KSWWWkSWK', '.KSSkSSK.', '..KKKKK..'];
const LEAF = ['.GGG...', 'GgggGG.', 'GggGGgG', '.GGgggG', '...GGG.'];
const flip = (m) => m.map((r) => [...r].reverse().join(''));
const PETAL = { K: '#5f6785', k: '#9aa3be', W: '#ffffff', S: '#dfe4f0' };
const LEAFY = { G: '#235c30', g: '#5fae62' };
const DEEP = { G: '#17402a', g: '#357a40' };
const bouquet = (p) => {
  // stems and twine, leaning a little toward her
  for (const [a, b, c] of [
    [68, 66, '#357a40'],
    [70, 69, '#5fae62'],
    [72, 72, '#357a40'],
  ]) {
    line(p, a, 103, b, 111, c);
    line(p, a + 1, 103, b + 1, 111, '#235c30');
  }
  for (let y = 85; y < 106; y++) {
    const x = 73 - Math.round((y - 85) * 0.22);
    p.r(x - 1, y, 8, 1, '#6b4426');
    p.r(x, y, 6, 1, y % 2 ? '#d9ae78' : '#b98252');
    p.r(x + 4, y, 2, 1, y % 2 ? '#b98252' : '#99683d');
  }
  // greens reaching out behind the flowers
  for (const [a, b, c, d] of [
    [76, 82, 63, 72],
    [76, 80, 69, 63],
    [76, 72, 75, 60],
    [80, 82, 92, 74],
  ])
    line(p, a, b, c, d, '#235c30');
  p.map(59, 69, LEAF, LEAFY);
  p.map(61, 77, LEAF, LEAFY);
  p.map(66, 62, LEAF, LEAFY);
  p.map(85, 81, flip(LEAF), DEEP);
  p.map(87, 75, flip(LEAF), DEEP);
  p.map(64, 82, LEAF, DEEP);
  p.map(80, 85, flip(LEAF), DEEP);
  poly(p, '#235c30', 68, 72, 86, 70, 87, 82, 80, 88, 71, 88, 67, 82);
  for (const [x, y] of [
    [70, 72],
    [76, 73],
    [80, 75],
    [74, 86],
    [78, 86],
    [69, 86],
    [85, 78],
    [84, 84],
  ])
    p.r(x, y, 2, 1, '#5fae62');
  // small roses, then blossoms, then the big rose in front
  p.map(72, 64, BUD, PETAL);
  p.map(80, 68, BUD, PETAL);
  p.map(66, 74, ROSE, PETAL);
  for (const [x, y] of [
    [79, 77],
    [83, 80],
    [79, 82],
  ]) {
    p.r(x + 1, y, 2, 4, '#fff');
    p.r(x, y + 1, 4, 2, '#fff');
    p.r(x + 2, y + 3, 1, 1, '#dfe4f0');
    p.r(x + 3, y + 2, 1, 1, '#dfe4f0');
    p.r(x + 1, y + 1, 2, 2, '#f4d35e');
  }
  for (const [x, y] of [
    [74, 59],
    [71, 60],
    [76, 61],
    [60, 75],
  ])
    p.r(x, y, 2, 2, '#fff');
};
// the back of her hand on the left, four fingers wrapped across the twine, the thumb peeking up behind
const HAND = [
  '...OOOOOOOOOO...',
  '..OLLLLMLLLLMO..',
  '.OLLLLLMMMMMDDO.',
  'OLLLLLMkkkkkkkO.',
  'OLLLLMLLLLLLLMMO',
  'OLLLLMMMMMMMMDDO',
  'OLLLMMkkkkkkkkO.',
  'OMLLMLLLLLLLMMO.',
  'OMLMMMMMMMMMDDO.',
  '.OMMMkkkkkkkkO..',
  '.ODMMLLLLLLMO...',
  '..ODMMMMMMDO....',
  '...OOOOOOOO.....',
];
const SKINNY = { O: '#7d4534', L: '#ffe6d0', M: '#f8d5b8', D: '#eebd9a', k: '#b97a5c' };
const pair = () => {
  const DOWN = 16,
    her = ((sink = DOWN), andie());
  sink = 0;
  const top = layers(
    132,
    140,
    // her hand on his sleeve, holding the bouquet
    bouquet,
    (p) => {
      p.box(69, 88, 4, 6, '#ffe6d0', '#7d4534');
      p.map(62, 91, HAND, SKINNY);
    },
  );
  const flat = grid(132, 140, (p) => {
    p.g.drawImage(her, 0, 0);
    p.g.drawImage(ben(), 0, 0);
    p.g.drawImage(top, 0, 0);
  });
  return part(132, 140, (p) => p.g.drawImage(flat, 0, 0));
};
const pairFaces = (p, x, y) => {
  const r = (a, b, w, h, c) => p.r(x + a, y + b, w, h, c),
    shut = blink(0.62),
    shut2 = blink(0.15),
    talking = step(8, 4) < 2 && talk(1),
    d = 16;
  // hers, looking up at him
  const e = '#5a3020';
  if (shut) {
    r(83, d + 26, 3, 1, e);
    r(92, d + 26, 5, 1, e);
  } else {
    r(83, d + 23, 3, 1, e);
    r(92, d + 23, 4, 1, e);
    r(96, d + 24, 1, 1, e);
    r(83, d + 24, 3, 3, '#fff');
    r(92, d + 24, 4, 3, '#fff');
    r(83, d + 24, 2, 3, '#2f6a58');
    r(92, d + 24, 2, 3, '#2f6a58');
    r(83, d + 24, 1, 1, '#fff');
    r(92, d + 24, 1, 1, '#fff');
    r(93, d + 27, 3, 1, '#dba07e');
  }
  r(83, d + 20, 2, 1, '#a8742f');
  r(92, d + 19, 4, 1, '#a8742f');
  r(96, d + 20, 1, 1, '#a8742f');
  r(85, d + 31, 3, 1, '#c98a6a');
  r(87, d + 30, 1, 1, '#dba07e');
  r(93, d + 30, 3, 2, '#f4a596');
  r(83, d + 31, 1, 1, '#f4a596');
  r(85, d + 33, 1, 1, '#b8364a');
  r(92, d + 33, 1, 1, '#b8364a');
  r(86, d + 34, 6, 1, '#c9445a');
  r(86, d + 35, 5, 1, '#fff');
  r(87, d + 36, 4, 1, '#c9445a');
  // his, looking down at her
  if (shut2) r(50, 25, 5, 1, '#5f3322');
  else {
    r(50, 22, 5, 1, '#33190f');
    r(51, 23, 4, 2, '#fff');
    r(53, 23, 2, 2, '#33567f');
    r(51, 25, 3, 1, '#c08259');
  }
  r(49, 19, 5, 1, '#4d2a19');
  r(50, 18, 5, 1, '#4d2a19');
  if (talking) {
    r(53, 34, 4, 1, '#5f2020');
    r(53, 35, 3, 1, '#a8384a');
    r(53, 36, 3, 1, '#c98070');
  } else {
    r(50, 34, 1, 1, '#8a4434');
    r(51, 35, 6, 1, '#8a4434');
    r(53, 34, 3, 1, '#fff');
  }
};
// the street, drawn the other way round and flipped when used: her building up to cx with
// the lit door at d, then trees and far buildings
const street = (p, w, b, cx, d, gap) => {
  const g = p.g;
  p.r(0, 0, w, b, '#2c3a78');
  p.r(0, b - 120, w, 120, '#3a4a8c');
  p.r(0, b - 70, w, 70, '#55619f');
  for (let i = 0; i < w / 6; i++) {
    const rnd = (k) => {
        const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
        return v - Math.floor(v);
      },
      x = Math.floor(rnd(1) * w),
      y = Math.floor(rnd(2) * Math.max(20, b - 90));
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
    for (const [dx, dy, r, c] of [
      [0, 4, 17, '#142a30'],
      [-3, 0, 14, '#1c4038'],
      [-6, -4, 8, '#2a5a48'],
      [6, 3, 6, '#245042'],
    ])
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
  for (let y = b - 128; y > -12; y -= 12) {
    p.r(0, y, e, 1, '#a87a4c');
    for (let x = ((y / 12) & 1) * 12; x < e; x += 24) p.r(x, y, 1, 12, '#a87a4c');
  }
  for (let y = b - 128; y < b; y += 12) {
    p.r(0, y, e, 1, '#a87a4c');
    for (let x = ((y / 12) & 1) * 12; x < e; x += 24) p.r(x, y, 1, 12, '#a87a4c');
  }
  for (const [y, h, c] of [
    [b - 134, 3, '#8a6038'],
    [b - 131, 6, '#efcf9a'],
    [b - 125, 2, '#d9b076'],
    [b - 123, 1, '#8a6038'],
  ])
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
  p.r(d - 7, b - 118, 66, 118, '#efd3a0');
  p.r(d - 7, b - 118, 66, 2, '#fff0c8');
  p.r(d - 7, b - 118, 2, 118, '#fff0c8');
  p.r(d, b - 111, 52, 111, K);
  p.r(d + 1, b - 110, 50, 110, '#ffe2a0');
  p.r(d + 1, b - 110, 50, 30, '#fff0c4');
  p.r(d + 6, b - 92, 16, 92, '#f5c878');
  p.r(d + 30, b - 92, 16, 92, '#f5c878');

  for (let k = 1; d - 7 - k * 52 > -52; k++) {
    const x = d - 7 - k * 52 + 8;
    p.box(x, b - 106, 34, 56, '#8a6038');
    p.r(x + 3, b - 103, 28, 50, '#ffdc8c');
    p.r(x + 3, b - 103, 28, 14, '#fff0c4');
    p.r(x + 16, b - 103, 2, 50, '#8a6038');
    p.r(x + 3, b - 80, 28, 2, '#8a6038');
    p.r(x + 4, b - 102, 7, 48, '#e08a72');
    p.r(x + 23, b - 102, 7, 48, '#e08a72');
    p.box(x - 3, b - 50, 40, 6, '#efcf9a');
    for (let i = 0; i < 8; i++) {
      p.r(x - 1 + i * 5, b - 57 + (i % 2) * 2, 4, 6, '#3c7a4c');
      p.r(x + i * 5, b - 58 + (i % 3), 2, 2, i % 2 ? '#ff8fb4' : '#fff');
    }
  }
  p.r(e - 5, 0, 6, b, K);
  p.r(e - 4, 0, 3, b, '#3a2a34');
  p.r(e - 4, 0, 1, b, '#6a4c50');
};
const cab = (p, x, y) => {
  const Y = '#ffc81f',
    D = '#d08a0c',
    L = '#ffe78a';
  p.g.drawImage(
    keep('cab', () =>
      part(130, 56, (p) => {
        poly(p, Y, 34, 20, 46, 4, 92, 4, 108, 20, 124, 24, 127, 44, 3, 44, 4, 26);
        p.r(3, 38, 124, 6, D);
        p.r(47, 5, 44, 2, L);
        p.r(6, 26, 116, 1, L);
        poly(p, '#26345e', 40, 20, 49, 8, 68, 8, 68, 20);
        poly(p, '#26345e', 72, 20, 72, 8, 90, 8, 102, 20);
        poly(p, '#5c74b4', 44, 20, 52, 9, 56, 9, 49, 20);
        p.r(70, 8, 1, 30, D);
        p.r(38, 22, 1, 16, D);
        p.r(76, 26, 6, 1, K);
        p.r(44, 26, 6, 1, K);
        for (let i = 0; i < 34; i++) p.r((6 + i * 3.5) | 0, 31 + (i % 2) * 2, 3, 2, K);
        p.box(60, 0, 20, 6, '#fff6cf');
        for (const c of [26, 104]) {
          oval(p, '#1a1320', c, 44, 10, 10);
          oval(p, '#c9d2e6', c, 44, 4, 4);
        }
      }),
    ),
    x,
    y,
  );
};
// ---- things on the table that play when tapped ----
// seconds since each was tapped; site.js counts them up and forgets them when they are over
const playing = {};
const ACT = {
  ball: { ends: 1.75, again: 0.66 },
  cheers: { ends: 1.25, again: 1.25 },
  tickets: { ends: 1.35, again: 1.35 },
  mags: { ends: 2.1, again: 2.1 },
  cards: { ends: 2.4, again: 0.3 },
  dog: { ends: 2.4, again: 0.5 },
  diamond: { ends: 1.3, again: 0.3 },
  // on the pull screen
  pup: { ends: 2.4, again: 0.5 },
  fern: { ends: 0.9, again: 0.2 },
};
// how high a thing is after hops of [seconds, height], and whether it is just touching down
const hops = (t, list) => {
  if (t === undefined) return { up: 0 };
  for (const [s, high] of list) {
    if (t < s) {
      const k = t / s;
      return { up: Math.round(high * 4 * k * (1 - k)), land: (k < 0.06 || k > 0.94) && high > 5 };
    }
    t -= s;
  }
  return { up: 0 };
};
// a sprite in the air: its shadow stays on the table and shrinks, and it squashes a little as it lands
const airborne = (p, c, x, y, { up, land }) => {
  if (land) p.g.drawImage(c, x - 1, y + 3, c.width + 2, c.height - 3);
  else p.g.drawImage(c, x, y - up);
};
const shade = (p, x, y, w, up) => {
  const s = Math.min(w >> 2, up >> 2);
  p.r(x + s, y, w - 2 * s, 2, 'rgba(20,10,25,.35)');
};
// eased steps between [seconds, ...values]
const ease = (k) => k * k * (3 - 2 * k);
const tween = (t, keys) => {
  if (t === undefined) return keys[0].slice(1);
  let i = keys.findIndex((k) => k[0] > t);
  if (i < 0) return keys.at(-1).slice(1);
  const a = keys[i - 1],
    b = keys[i],
    k = ease((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
};
const glint = (p, x, y, l, c) => {
  if (l < 0) return;
  p.r(x - l, y, 2 * l + 1, 1, c);
  p.r(x, y - l, 1, 2 * l + 1, c);
  if (l > 2) {
    p.r(x - 1, y - 1, 3, 3, c);
  }
  p.r(x, y, 1, 1, '#fff');
};
const sodaCup = (diet) =>
  keep('cola' + diet, () =>
    part(24, 40, (p) => {
      const A = diet ? '#e9edf6' : '#d92b3a',
        D = diet ? '#b9c2d8' : '#9c1826',
        L = diet ? '#fff' : '#ff7a80',
        T = diet ? '#d92b3a' : '#fff';
      poly(p, A, 3, 13, 20, 13, 18, 38, 5, 38);
      p.r(4, 14, 2, 18, L);
      poly(p, D, 17, 14, 20, 14, 18, 38, 15, 38);
      p.r(2, 10, 19, 3, '#fff');
      p.r(2, 12, 19, 1, '#cfd6e8');
      p.r(13, 1, 2, 9, diet ? '#d92b3a' : '#fff');
      p.r(13, 1, 6, 2, diet ? '#d92b3a' : '#fff');
      if (diet) {
        p.r(4, 18, 15, 13, '#fff');
        text(p, Math.round(11.5 - tw('DIET') / 2), 19, 'DIET', T);
        text(p, Math.round(11.5 - tw('COKE') / 2), 25, 'COKE', T);
      } else text(p, Math.round(11.5 - tw('COKE') / 2), 22, 'COKE', T);
    }),
  );
// a cup tipped to one side: each row of pixels moves over a little more than the one below
const tipped = (diet, by) =>
  keep('cup' + diet + ',' + by, () =>
    grid(40, 40, (q) => {
      for (let i = 0; i < 40; i++)
        q.g.drawImage(sodaCup(diet), 0, i, 24, 1, 8 + Math.round(((39 - (i > 16 && i < 32 ? 24 : i)) / 39) * by), i, 24, 1);
    }),
  );
// coke and diet coke. Tapped, they lift, swing together twice and clink
const cokes = (p, x, y, w) => {
  const t = playing.cheers,
    [apart, up, lean] = tween(t, [
      [0, 0, 0, 0],
      [0.24, 11, 15, -2],
      [0.4, 3, 19, 3],
      [0.47, 3, 19, 3],
      [0.62, 9, 17, -1],
      [0.76, 3, 19, 3],
      [0.83, 3, 19, 3],
      [1.2, 0, 0, 0],
    ]),
    a = Math.round(apart),
    h = Math.round(up),
    l = Math.round(lean),
    s = Math.max(0, x + 43 + a - w) * (a > 0);
  for (const [diet, X, Y, L] of [
    [false, x - a - s, y, l],
    [true, x + 21 + a - s, y + 2, -l],
  ]) {
    shade(p, X - 1, Y, 20, h);
    p.g.drawImage(tipped(diet, L), X - 11, Y - 39 - h);
  }
  if (t === undefined) return;
  const X = x + 20 - s,
    Y = y - 46;
  for (const at of [0.4, 0.76]) {
    const k = (t - at) / 0.34;
    if (k < 0 || k > 1) continue;
    const d = Math.round(5 + k * 7);
    if (k < 0.6)
      for (const [i, j] of [
        [-1, -1],
        [0, -1.3],
        [1, -1],
      ])
        line(p, Math.round(X + i * d * 0.7), Math.round(Y + j * d * 0.7), Math.round(X + i * d * 1.1), Math.round(Y + j * d * 1.1), '#fff6cf');
    for (const [i, j] of [
      [-13, 15],
      [-6, 21],
      [7, 20],
      [14, 13],
    ])
      p.r(Math.round(X + i * k * 1.2), Math.round(Y - j * k * 1.6 + 26 * k * k), 2, 2, '#7a3b1e');
  }
};
// x is the middle, y is where it touches the table
const ball = (p, x, y) => {
  const hop = hops(playing.ball, [
    [0.64, 52],
    [0.48, 28],
    [0.34, 13],
    [0.2, 4],
  ]);
  shade(p, x - 14, y, 30, hop.up);
  airborne(
    p,
    keep('ball', () =>
      part(42, 42, (p) => {
        oval(p, '#c95f1c', 20, 20, 18, 18);
        oval(p, '#e8782c', 19, 19, 16, 16);
        oval(p, '#f79a4c', 14, 13, 8, 7);
        oval(p, '#e8782c', 16, 16, 8, 7);
        p.r(10, 8, 4, 2, '#ffc48a');
        p.r(8, 10, 2, 4, '#ffc48a');
        const dot = (x, y) => {
          if (Math.hypot(x - 20, y - 20) < 18) p.r(x, y, 1, 1, K);
        };
        for (let t = -18; t <= 18; t++) {
          const k = Math.sqrt(Math.max(0, 1 - (t * t) / 324));
          dot(20 + t, 20 + Math.round(k * 3));
          dot(20 + t, 21 + Math.round(k * 3));
          dot(20 + Math.round(k * 3), 20 + t);
          const q = Math.round(8 + (t * t) / 32);
          dot(20 - q, 20 + t);
          dot(20 + q, 20 + t);
          dot(19 - q, 20 + t);
        }
      }),
    ),
    x - 20,
    y - 38,
    hop,
  );
};
// the love fern, y is the rim of the pot
const bigFern = (p, x, y) => {
  const f = [
    [-27, -14],
    [-23, -30],
    [-15, -42],
    [-5, -48],
    [7, -47],
    [17, -39],
    [25, -27],
    [28, -11],
  ];
  p.r(x - 14, y + 27, 32, 2, 'rgba(20,10,25,.35)');
  f.forEach(([dx, dy], i) => {
    for (const [o, c] of [
      [1, '#1f5c33'],
      [0, i % 2 ? '#58b368' : '#3c944e'],
    ])
      for (let k = 0; k <= 1; k += 0.02) {
        const X = Math.round(x + dx * k + 3 * k * k * wave(4, i * 0.05)),
          Y = Math.round(y + dy * Math.sin(k * 1.9) + k * k * 14);
        p.r(X - 1, Y + o, 3, 1, c);
        const n = Math.round(k * 50);
        if (n % 4 == 0 && k > 0.1) {
          const q = Math.round(6 - Math.abs(k - 0.45) * 7);
          p.r(X - q, Y + 1 + o, 2 * q + 1, 1, c);
          p.r(X - q + 1, Y + 2 + o, 2 * q - 1, 1, c);
        }
      }
  });
  p.g.drawImage(
    keep('pot', () =>
      part(34, 32, (p) => {
        poly(p, '#c96f3b', 5, 9, 29, 9, 26, 30, 8, 30);
        poly(p, '#96491f', 22, 9, 29, 9, 26, 30, 21, 30);
        p.r(2, 2, 30, 8, '#e0894f');
        p.r(2, 2, 30, 2, '#f2a873');
        p.r(24, 2, 8, 8, '#c96f3b');
        p.r(9, 12, 2, 14, '#e0894f');
      }),
    ),
    x - 17,
    y - 3,
  );
};
// the yellow diamond necklace: little diamond flowers all the way round, a cluster, then a big square stone hung by its corner
const necklace = (p, x, y, rx, ry) => {
  const N = rx > 20 ? 18 : 14;
  p.g.drawImage(
    keep('neck' + rx + ',' + ry, () =>
      part(rx * 2 + 9, ry * 2 + 30, (q) => {
        const X = rx + 4,
          Y = ry + 3;
        for (let i = 0; i < N * 2; i++) {
          const a = (((i / (N * 2)) * 360 + 90) * Math.PI) / 180,
            u = Math.round(X + rx * Math.cos(a)),
            v = Math.round(Y + ry * Math.sin(a));
          if (i % 2) q.r(u, v, 2, 2, '#c3cbe0');
          else {
            q.r(u - 1, v, 3, 1, '#fff');
            q.r(u, v - 1, 1, 3, '#fff');
            q.r(u, v, 1, 1, '#dfe6f7');
          }
        }
        const m = X,
          t = Y + ry;
        q.r(m - 1, t, 3, 3, '#fff');
        q.r(m - 3, t + 3, 7, 2, '#dfe6f7');
        q.r(m - 2, t + 3, 2, 1, '#fff');
        q.r(m + 1, t + 3, 2, 1, '#fff');
        q.r(m - 1, t + 5, 3, 2, '#fff');
        const c = t + 11;
        poly(q, '#f7b51c', m - 1, c - 5, m + 2, c - 5, m + 6, c - 1, m + 6, c + 2, m + 2, c + 6, m - 1, c + 6, m - 5, c + 2, m - 5, c - 1);
        poly(q, '#ffe27a', m - 1, c - 5, m + 2, c - 5, m, c - 2, m - 2, c, m - 5, c + 1, m - 5, c - 1);
        poly(q, '#d98a0a', m + 6, c, m + 6, c + 2, m + 2, c + 6, m - 1, c + 6, m + 1, c + 3, m + 3, c + 1);
        q.r(m - 1, c - 2, 1, 1, '#fff');
      }),
    ),
    x - rx - 4,
    y - ry - 3,
  );
  const q = step(4, 12);
  if (q < 3) {
    const l = q == 1 ? 3 : 1;
    p.r(x + 3 - l, y + ry + 9, 2 * l + 1, 1, '#fff');
    p.r(x + 3, y + ry + 9 - l, 1, 2 * l + 1, '#fff');
  }
  // tapped: the stone flashes, then sparkles run up both sides of the chain
  const t = playing.diamond;
  if (t === undefined) return;
  const size = (at, big) => {
    const k = (t - at) / 0.42;
    return k < 0 || k >= 1 ? -1 : Math.round(big * Math.sin(k * Math.PI));
  };
  glint(p, x + 1, y + ry + 11, size(0, 13), '#fff3b0');
  glint(p, x + 1, y + ry + 11, size(0.5, 8), '#fff3b0');
  [
    [9, 4, 0.1],
    [-8, 15, 0.18],
    [10, 18, 0.3],
    [-10, 5, 0.36],
    [3, 22, 0.44],
  ].forEach(([a, b, at]) => glint(p, x + a, y + ry + b, size(at, 5), '#ffe27a'));
  for (let i = 1; i < 6; i++)
    for (const s of [-1, 1]) {
      const a = ((90 + s * i * 32) * Math.PI) / 180;
      glint(p, Math.round(x + rx * Math.cos(a)), Math.round(y + ry * Math.sin(a)), size(0.12 * i + 0.1, i % 2 ? 4 : 3), '#fff');
    }
};
// a tall stack of magazines with Andie's issue standing on top
const pile = (p, x, y) => {
  p.r(x - 1, y, 46, 2, 'rgba(20,10,25,.35)');
  const art = keep('pile', () =>
    grid(46, 82, (q) => {
      [
        [3, 74, '#6fc3df'],
        [6, 67, '#f7a6c0'],
        [2, 60, '#8fd19a'],
        [5, 53, '#ffd45e'],
      ].forEach(([a, b, c]) => {
        q.box(a, b, 38, 8, '#fffdf5');
        q.r(a + 1, b + 1, 36, 3, c);
        q.r(a + 1, b + 5, 36, 1, '#d8cfc0');
      });
      q.box(8, 10, 32, 44, '#d9455f');
      q.r(9, 11, 30, 9, '#fff');
      for (const a of [12, 17, 22, 27, 32]) q.r(a, 14, 4, 3, '#d9455f');
      q.r(38, 20, 1, 33, '#a92e46');
      q.r(13, 24, 3, 2, '#ffe28a');
      q.r(15, 24, 3, 12, '#ffe28a');
      q.r(13, 34, 7, 2, '#ffe28a');
      q.box(22, 24, 9, 12, '#ffe28a');
      q.r(22, 24, 9, 12, '#ffe28a');
      q.r(25, 27, 3, 6, '#d9455f');
      q.map(25, 41, ['.WW.WW.', 'WWWWWWW', 'WWWKWWW', '.WKWWW.', '..WKW..', '...W...'], { W: '#fff', K: '#7a1f33' });
      for (const [b, c] of [
        [41, 9],
        [44, 7],
        [47, 9],
      ])
        q.r(12, b, c, 1, '#ffc2cc');
    }),
  );
  p.g.drawImage(art, x, y - 82);
  // tapped, the top issue's cover swings open to the left, waits, and shuts again
  const [k] = tween(playing.mags, [
    [0, 0],
    [0.5, 1],
    [1.45, 1],
    [1.95, 0],
  ]);
  if (k <= 0) return;
  const X = x + 8,
    Y = y - 72;
  p.box(X, Y, 32, 44, '#fffdf5');
  p.r(X + 1, Y + 1, 2, 42, '#d8cfc0');
  p.r(X + 6, Y + 5, 21, 3, '#d9455f');
  p.box(X + 6, Y + 11, 21, 13, '#8fd0f2');
  p.map(X + 13, Y + 14, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], { R: '#d9455f' });
  for (const [b, c] of [
    [28, 21],
    [31, 18],
    [34, 21],
    [37, 13],
  ])
    p.r(X + 6, Y + b, c, 1, '#b9ab8a');
  const a = k * 2.55,
    c = Math.cos(a),
    s = Math.sin(a),
    n = Math.max(1, Math.round(Math.abs(c) * 31));
  for (let j = 0; j <= n; j++) {
    const d = j / n,
      at = X + (c > 0 ? j : -j),
      up = Y - Math.round(d * s * 7),
      u = Math.round(d * 31);
    if (c > 0) p.g.drawImage(art, 8 + u, 10, 1, 44, at, up, 1, 44);
    else {
      p.r(at, up, 1, 44, K);
      if (j && j < n) p.r(at, up + 1, 1, 42, j < 3 ? '#cdbf9c' : '#f1e6cc');
      if (j > 3 && j < n - 3) for (const b of [8, 12, 16, 20]) p.r(at, up + b, 1, 1, '#cbbf9f');
    }
  }
};
// small things from the movie: two tickets to the game, the card game, and her notes with a pen
const flat = (p, k, x, y, w, h, f) => {
  p.g.drawImage(
    keep(k, () =>
      grid(w + 2, h + 2, (q) => {
        q.g.globalAlpha = 0.35;
        q.g.drawImage(
          grid(w, h, (z) => {
            z.g.drawImage(part(w, h, f), 0, 0);
            z.g.globalCompositeOperation = 'source-in';
            z.r(0, 0, w, h, '#140a19');
          }),
          1,
          2,
        );
        q.g.globalAlpha = 1;
        q.g.drawImage(part(w, h, f), 0, 0);
      }),
    ),
    x,
    y,
  );
};
// two tickets, one on the other. Tapped, they slide open like a fan and shut again, both turning around their right end:
// the white and blue one anticlockwise, the orange one clockwise
const turned = (q, deg, px, py, oy) => {
  const c = Math.cos((deg * Math.PI) / 180),
    s = Math.sin((deg * Math.PI) / 180),
    at = (x, y) => [px + (x - px) * c - (y - py) * s, oy + py + (x - px) * s + (y - py) * c];
  return {
    poly: (k, ...v) => poly(q, k, ...v.flatMap((_, i) => (i % 2 ? [] : at(v[i], v[i + 1])))),
    dot: (x, y, w, h, k) => {
      for (let i = 0; i < w; i++)
        for (let j = 0; j < h; j++) {
          const [a, b] = at(x + i, y + j);
          q.r(Math.round(a), Math.round(b), 1, 1, k);
        }
    },
    ball: (x, y, r, k) => {
      const [a, b] = at(x, y);
      oval(q, k, Math.round(a), Math.round(b), r, r);
    },
  };
};
const tickets = (p, x, y) => {
  const [k] = tween(playing.tickets, [
      [0, 0],
      [0.42, 1.12],
      [0.52, 1],
      [0.85, 1],
      [1.22, -0.1],
      [1.32, 0],
    ]),
    A = Math.round((24 * k) / 2) * 2,
    B = Math.round((17 * k) / 2) * 2,
    up = 18;
  y -= up + (k > 0 ? Math.round(3 * Math.min(1, k)) : 0);
  flat(p, 'tixA' + A, x, y, 42, 62, (q) => {
    const t = turned(q, A, 35, 11, up);
    t.poly('#e8782c', 8, 2, 37, 5, 36, 17, 6, 13);
    t.poly('#ffc48a', 9, 3, 14, 3, 13, 14, 7, 13);
    t.dot(18, 7, 14, 1, '#fff0dc');
    t.dot(18, 10, 10, 1, '#fff0dc');
  });
  flat(p, 'tixB' + B, x, y, 42, 62, (q) => {
    const t = turned(q, -B, 32, 14, up);
    t.poly('#fff6dc', 3, 9, 32, 7, 34, 19, 4, 22);
    t.poly('#3f6fd0', 3, 9, 10, 8, 11, 21, 4, 22);
    t.ball(22, 14, 4, '#e8782c');
    t.dot(18, 14, 9, 1, K);
    t.dot(22, 10, 1, 9, K);
    t.dot(29, 10, 2, 1, '#c9b98c');
    t.dot(29, 13, 3, 1, '#c9b98c');
    t.dot(30, 16, 2, 1, '#c9b98c');
    t.dot(6, 12, 2, 1, '#fff');
    t.dot(6, 15, 2, 1, '#fff');
    t.dot(7, 18, 2, 1, '#fff');
  });
};
const cards = (p, x, y) =>
  flat(p, 'cards', x, y, 44, 27, (q) => {
    const card = (a, b, lean, red) => {
      for (let i = -1; i < 21; i++) {
        const o = a + Math.round(lean * (1 - i / 20)),
          e = i < 0 || i > 19;
        q.r(o - (e ? 0 : 1), b + i, e ? 13 : 15, 1, K);
        if (!e) q.r(o, b + i, 13, 1, '#fffdf5');
      }
      const o = a + Math.round(lean * 0.5),
        c = red ? '#d9263f' : '#1c2347';
      q.map(o + 4, b + 7, red ? ['RR.RR', 'RRRRR', 'RRRRR', '.RRR.', '..R..'] : ['..R..', '.RRR.', 'RRRRR', 'R.R.R', '.RRR.'], { R: c });
      q.r(a + Math.round(lean * 0.9) + 2, b + 2, 2, 2, c);
    };
    card(7, 5, -6, 1);
    card(15, 3, 0, 0);
    card(23, 5, 6, 1);
  });
const notes = (p, x, y) =>
  flat(p, 'pad', x, y, 38, 38, (q) => {
    poly(q, '#fbe58a', 4, 5, 27, 2, 31, 33, 8, 36);
    poly(q, '#d9455f', 4, 5, 27, 2, 28, 6, 5, 9);
    for (let i = 0; i < 5; i++) {
      const a = 8 + (i >> 1),
        b = 13 + i * 4;
      q.r(a, b, 8, 1, '#b9a04a');
      q.r(a + 8, b - 1, i == 4 ? 4 : 9, 1, '#b9a04a');
    }
    poly(q, '#3f6fd0', 34, 10, 37, 12, 25, 29, 22, 27);
    poly(q, '#f4d35e', 22, 27, 25, 29, 21, 32);
  });
// the open magazine: two pages rising toward the fold
const magazine = (p, x, y, w, h) => {
  const m = (w / 2) | 0,
    rise = (i) => {
      const k = Math.abs(i - m) / m;
      return Math.round(3 * Math.sin(k * Math.PI) * 0.9 - (k < 0.06 ? -1 : 0));
    };
  p.r(x - 1, y + h + 1, w + 2, 3, 'rgba(20,10,25,.4)');
  p.r(x - 3, y + 4, w + 6, h - 1, K);
  p.r(x - 2, y + 5, w + 4, h - 3, '#f4d35e');
  p.r(x - 2, y + h, w + 4, 1, '#c79a26');
  for (let i = 0; i < w; i++) {
    const t = y + 4 - rise(i),
      z = y + h - t;
    p.r(x + i, t - 1, 1, z + 2, K);
    p.r(x + i, t, 1, z, Math.abs(i - m) < 2 ? '#cdbf9c' : Math.abs(i - m) < 5 ? '#ece2c8' : '#fffdf5');
  }
  p.r(x, y + 4, 1, h - 4, K);
  p.r(x + w - 1, y + 4, 1, h - 4, K);
};
// Krull sitting up on the table in his blue sweater
const krull = (p, x, y) => {
  const S = '#e8b8a6',
    D = '#c48c7c',
    W = '#fff8ec',
    G = '#ded0c4';
  p.r(x + 4, y + 59, 34, 2, 'rgba(20,10,25,.35)');
  // a slow wag all the time; tapped, a fast one, with happy closed eyes
  const t = playing.dog,
    wag = t === undefined ? Math.round(2 * wave(8)) : Math.round(4 * Math.sin(t * 34));
  if (t !== undefined) y -= Math.abs(Math.round(Math.sin(t * 17)));
  p.g.drawImage(
    keep('tail' + wag, () =>
      part(54, 62, (q) => {
        poly(q, W, 34, 46, 40, 40, 44 + wag, 32, 45 + wag, 38, 43 + (wag >> 1), 48, 36, 54);
        line(q, 42 + wag, 37, 41 + (wag >> 1), 45, G);
      }),
    ),
    x,
    y,
  );
  p.g.drawImage(
    keep('krull', () =>
      stack(
        46,
        62,
        (q) => {
          poly(q, '#5f9fe0', 13, 28, 29, 28, 35, 40, 37, 56, 8, 56, 8, 40);
          q.r(9, 46, 28, 3, '#fff');
          q.r(9, 52, 28, 2, '#fff');
          poly(q, '#3f78b8', 33, 40, 35, 40, 37, 56, 33, 56);
        },
        (q) => {
          q.r(10, 52, 8, 7, S);
          q.r(24, 52, 8, 7, S);
          q.r(9, 57, 10, 3, W);
          q.r(23, 57, 10, 3, W);
        },
        (q) => {
          poly(q, S, 9, 18, 3, 10, 1, 2, 8, 4, 14, 12);
          poly(q, W, 4, 14, 0, 18, 1, 8, 3, 8);
        },
        (q) => {
          poly(q, S, 32, 18, 38, 10, 40, 2, 33, 4, 27, 12);
          poly(q, W, 37, 14, 41, 18, 40, 8, 38, 8);
        },
        (q) => {
          poly(q, S, 11, 10, 30, 10, 33, 20, 29, 28, 26, 33, 15, 33, 12, 28, 8, 20);
          poly(q, D, 16, 28, 25, 28, 24, 33, 17, 33);
          q.r(18, 26, 5, 3, K);
        },
        (q) => {
          poly(q, W, 12, 14, 10, 8, 15, 3, 21, 1, 27, 3, 31, 8, 29, 14, 25, 10, 21, 14, 17, 10);
          q.r(17, 5, 1, 4, G);
          q.r(23, 4, 1, 5, G);
        },
        (q) => q.r(13, 33, 16, 3, '#e0364c'),
      ),
    ),
    x,
    y,
  );
  if (t !== undefined) {
    for (const o of [12, 25]) {
      p.r(x + o, y + 20, 1, 2, K);
      p.r(x + o + 1, y + 19, 3, 1, K);
      p.r(x + o + 4, y + 20, 1, 2, K);
    }
    p.r(x + 17, y + 29, 7, 1, K);
    p.r(x + 19, y + 30, 3, 3, '#ee6a80');
    return;
  }
  for (const o of [13, 25]) blink(0.45) ? p.r(x + o, y + 21, 4, 1, D) : (p.r(x + o, y + 19, 4, 4, K), p.r(x + o + 1, y + 19, 1, 1, '#fff'));
};
const chain = (L, w) => [L.flat ? 20 : w > 300 ? 23 : 20, L.flat ? (L.set > 9 ? 5 : 3) : 10];
function homeScene(p, w, h, L) {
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
  const far = w > 300,
    x = L.x,
    y = b - 137 + step(4, 2),
    cx0 = cx - 234;
  if (far) {
    p.g.save();
    p.g.translate(cx0 + 130, 0);
    p.g.scale(-1, 1);
    cab(p, 0, b - 54);
    p.g.restore();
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
    const a = i * 2.4,
      q = 5 + ((i * 5) % 14);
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
  p.g.drawImage(keep('pair', pair), x, y);
  pairFaces(p, x, y);
  // table
  p.r(0, b, w, h - b, '#8a5c38');
  p.r(0, b, w, 1, K);
  p.r(0, b + 1, w, 2, '#b98252');
  for (let q = b + 10; q < h - 6; q += 8) p.r(0, q, w, 1, '#744a2b');
  p.r(0, h - 6, w, 1, K);
  p.r(0, h - 5, w, 5, '#5e3a20');
  // back row first, then what sits closer to us
  if (L.dog) bigFern(p, L.fern, b + 6);
  ball(p, L.ball, L.ballY);
  if (L.mags) pile(p, L.mags, L.magsY);
  if (L.tix && !L.flat) tickets(p, L.tix, L.tixY);
  if (L.dog) {
    notes(p, L.pad, L.padY);
    cards(p, L.cards, L.cardsY);
  }
  cokes(p, L.cup, b + L.set, w);
  if (L.dog) krull(p, L.dog, b - 43);
  magazine(p, L.mx, L.my, L.mw, L.mh);
  if (L.tix && L.flat) tickets(p, L.tix, L.tixY);
  necklace(p, L.neck, L.neckY, ...chain(L, w));
  // a small picture and some lines of the article under the play button
  if (L.mh < 50) return;
  const m = L.mx + (L.mw >> 1);
  for (let i = 0; i < 3; i++) p.r(m + 9, L.my + L.mh - 13 + i * 4, (L.mw >> 1) - (i == 2 ? 34 : 18), 1, '#cbbf9f');
}

// ---------- The sunset road and the birds ----------
// ---- picking a machine: Ben and Andie on the motorcycle by the sea at sunset ----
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
const riders = (f) =>
  part(74, 52, (p) => {
    const D = '#2a1233',
      spin = f % 2,
      tube = (c, r, ...q) => {
        for (let i = 0; i + 3 < q.length; i += 2) {
          const n = Math.max(Math.abs(q[i + 2] - q[i]), Math.abs(q[i + 3] - q[i + 1]));
          for (let k = 0; k <= n; k++)
            p.r(Math.round(q[i] + ((q[i + 2] - q[i]) * k) / n - r / 2), Math.round(q[i + 1] + ((q[i + 3] - q[i + 1]) * k) / n - r / 2), r, r, c);
        }
      };
    // wheels
    for (const x of [13, 53]) {
      disc(p, x, 40, 9, D);
      disc(p, x, 40, 6, '#8a4478');
      if (spin) {
        line(p, x - 5, 40, x + 5, 40, '#d58aa8');
        line(p, x, 35, x, 45, '#d58aa8');
      } else {
        line(p, x - 4, 36, x + 4, 44, '#d58aa8');
        line(p, x - 4, 44, x + 4, 36, '#d58aa8');
      }
      disc(p, x, 40, 1, '#ffd0a0');
    }
    // frame, engine, pipe, seat and tank
    tube('#d9a3b6', 2, 20, 24, 13, 40);
    poly(p, '#4a2352', 23, 31, 43, 30, 45, 42, 26, 42);
    p.r(28, 34, 9, 2, '#a86a94');
    p.r(28, 37, 9, 2, '#a86a94');
    p.r(28, 40, 9, 1, '#a86a94');
    tube('#f0b8b0', 3, 38, 41, 62, 42);
    poly(p, '#d6344e', 46, 30, 57, 28, 64, 34, 62, 36, 56, 32, 47, 33);
    poly(p, '#d6344e', 19, 25, 35, 24, 36, 31, 22, 31);
    p.r(21, 26, 12, 1, '#ff8a80');
    poly(p, D, 34, 28, 54, 26, 55, 30, 35, 31);
    tube(D, 2, 18, 19, 24, 21);
    p.box(12, 22, 6, 6, '#ffe9a8');
    poly(p, '#d6344e', 5, 31, 13, 28, 20, 32, 18, 33, 13, 31, 6, 34);
    // Andie behind, holding on to him
    const s = f % 4,
      hair = [
        [0, 0],
        [1, -1],
        [0, 1],
        [-1, 0],
      ][s];
    poly(p, '#e2a93f', 47, 11, 56, 9 + hair[0], 66, 11 + hair[1], 69, 14 - hair[0], 60, 15 + hair[0], 52, 18, 47, 17);
    poly(p, '#ffd97a', 48, 11, 56, 10 + hair[0], 65, 12 + hair[1], 56, 13 + hair[0], 49, 14);
    poly(p, '#f7e3ea', 39, 17, 47, 16, 50, 29, 40, 30);
    poly(p, '#d9a9c4', 46, 17, 48, 17, 50, 29, 46, 29);
    tube('#3f5f9e', 5, 45, 30, 36, 32, 39, 41);
    p.r(34, 42, 8, 3, '#fff');
    // Ben in front
    tube('#2f3d78', 5, 33, 30, 24, 33, 28, 41);
    p.r(23, 42, 8, 3, D);
    poly(p, '#53316e', 27, 16, 36, 15, 39, 29, 29, 30);
    poly(p, '#3a2050', 35, 16, 37, 16, 39, 29, 35, 29);
    tube('#6a4188', 4, 30, 19, 24, 23, 19, 20);
    p.r(17, 18, 3, 3, '#f0b48a');
    tube('#f7e3ea', 4, 42, 20, 37, 25, 31, 25);
    p.r(28, 24, 4, 3, '#f5c3a0');
    // helmets, faces toward the road
    for (const [x, c, l, sk] of [
      [43, '#ff8fa8', '#ffd0d8', '#ffd3b4'],
      [28, '#d6344e', '#ff8a80', '#f0b48a'],
    ]) {
      p.r(x - 5, 10, 6, 6, sk);
      disc(p, x, 8, 6, c);
      p.r(x - 6, 9, 5, 5, sk);
      p.r(x - 7, 11, 1, 2, sk);
      p.r(x - 5, 10, 1, 2, K);
      p.r(x - 6, 13, 2, 1, '#b8405a');
      p.r(x - 7, 7, 7, 2, D);
      p.r(x - 2, 3, 4, 1, l);
      p.r(x - 1, 9, 2, 6, c);
      p.r(x + 1, 8, 1, 3, l);
    }
  });
// F is where the wheels touch the road, bx the middle of the motorcycle
const sunsetRoad = (p, w, h, { F, bx, sx, sr }) => {
  const hz = F - 48,
    key = w + ',' + hz;
  p.g.drawImage(
    keep('sky' + key, () => skyArt(w, hz)),
    0,
    0,
  );
  const row = (k, y, v, n, tall, c) => {
    const im = keep('cl' + k + tall, () => cloudRow(k, n, tall, c)),
      d = Math.round(now * v) % 320;
    for (let x = d - 320; x < w; x += 320) p.g.drawImage(im, x, Math.round(y - tall * 0.6));
  };
  for (let i = 0; i < w / 14; i++) {
    const y = Math.round(rnd(i, 7) * hz * 0.3),
      a = wave(8, rnd(i, 9)) * 0.5 + 0.5;
    p.g.globalAlpha = 0.15 + 0.85 * a;
    p.r(Math.round(rnd(i, 3) * w), y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#ffe9b8');
  }
  p.g.globalAlpha = 1;
  row(11, hz * 0.16, 1 / 3, 5, Math.min(44, hz * 0.3) | 0, ['#ff8cc0', '#f763ae', '#c84aa6']);
  row(23, hz * 0.42, 2 / 3, 5, Math.min(40, hz * 0.28) | 0, ['#ffa07e', '#ff6fa0', '#e8508f']);
  // the sun, cut by bands near the water
  for (let y = -sr; y <= 0; y++) {
    const a = Math.round(Math.sqrt(sr * sr - y * y)),
      t = -y;
    if (
      [
        [2, 2],
        [8, 2],
        [15, 1],
      ].some(([s, n]) => t >= s && t < s + n)
    )
      continue;
    p.r(sx - a, hz + y, 2 * a, 1, t > sr * 0.55 ? '#ff5a36' : '#ff4430');
  }
  row(37, hz * 0.72, 1, 4, Math.min(22, hz * 0.18) | 0, ['#ffc27a', '#ff9c5c', '#ff7a5c']);
  // sea with moving streaks and the sun on the water
  p.r(0, hz, w, F - hz, '#4f8a86');
  p.r(0, hz, w, 1, '#ffb070');
  for (let i = 0; i < w / 5; i++) {
    const v = (i % 3) - 1 || 1,
      x = ((Math.round(rnd(i, 1) * w + now * v * 2) % w) + w) % w;
    p.r(x, hz + 2 + Math.floor(rnd(i, 2) * 18), 5 + Math.round(rnd(i, 4) * 9), 1, ['#7fb09a', '#36686f', '#c9c08a'][i % 3]);
  }
  for (let i = 0; i < 9; i++) {
    const a = Math.round(sr * (0.85 - i * 0.07) + 3 * wave(4, i * 0.37));
    p.r(sx - a + (i % 2 ? 4 : -3), hz + 1 + i * 2, 2 * a, 1, i % 2 ? '#ff9a62' : '#ff7a52');
  }
  // railing and road slide past while the motorcycle keeps its place
  const go = Math.round(now * 52),
    rail = F - 29;
  p.r(0, rail, w, 3, '#8c2a62');
  p.r(0, rail, w, 1, '#d9507c');
  p.r(0, rail + 8, w, 2, '#7a2258');
  for (let x = (go % 26) - 26; x < w; x += 26) {
    p.r(x, rail, 4, 16, '#8c2a62');
    p.r(x, rail, 1, 16, '#d9507c');
  }
  p.r(0, F - 14, w, h, '#5e1f52');
  p.r(0, F - 12, w, h, '#f0604e');
  p.r(0, F - 12, w, 2, '#ff8a62');
  for (let i = 0; i < w / 16; i++) {
    const x = ((Math.round(rnd(i, 5) * w) + go * 2) % (w + 40)) - 40;
    p.r(x, F - 8 + Math.floor(rnd(i, 6) * (h - F + 8)), 16 + (i % 3) * 6, 1, i % 2 ? '#ff8a62' : '#d44a4c');
  }
  const f = Math.floor(now * 8) % 4;
  p.r(bx - 32, F - 1, 66, 3, 'rgba(60,10,50,.45)');
  p.g.drawImage(
    keep('ride' + f, () => riders(f)),
    bx - 37,
    F - 50 - step(0.5, 2),
  );
};
// a gull that carries one machine: wings up, level, down, level
const gull = (f, shut) =>
  part(60, 40, (p) => {
    const tip = [-17, -7, 11, 3][f],
      W = '#fffaf2',
      G = '#b9b4d0',
      D = '#8d88ad';
    poly(p, D, 23, 20, 33, 20, 30 + 4, 20 + tip * 0.55, 37, 20 + tip, 26, 20 + tip * 0.7); // far wing
    poly(p, G, 38, 18, 52, 15, 54, 19, 50, 24, 38, 25);
    poly(p, W, 16, 17, 24, 15, 36, 17, 44, 20, 38, 26, 28, 28, 20, 26, 14, 22);
    p.r(24, 26, 12, 1, '#e2dcec'); // tail and body
    disc(p, 14, 17, 5, W);
    poly(p, '#ff9d2e', 4, 17, 10, 16, 10, 20, 6, 20);
    p.r(4, 19, 2, 2, '#e2741c');
    if (shut) p.r(11, 17, 3, 1, K);
    else p.r(12, 15, 2, 3, K);
    p.r(16, 20, 2, 1, '#ffb3b3');
    poly(p, G, 22, 19, 37, 19, 40, 20 + tip * 0.5, 46, 20 + tip, 34, 20 + tip * 0.85, 26, 20 + tip * 0.45);
    poly(p, '#3a3358', 38, 20 + tip * 0.75, 46, 20 + tip, 36, 20 + tip * 0.9);
  });
const FLY_W = 74;
const FLY_H = 96;
const mirrored = (c) => {
  const m = document.createElement('canvas'),
    g = m.getContext('2d');
  m.width = c.width;
  m.height = c.height;
  g.scale(-1, 1);
  g.drawImage(c, -c.width, 0);
  return m;
};
const flier = (p, f, shut, back, machine) => {
  for (const [a, b, c, d] of [
    [23, 27, 6, 49],
    [33, 27, 53, 49],
  ]) {
    line(p, a, b, c, d, K);
    line(p, a + 1, b, c + 1, d, '#f4d9a0');
    line(p, a + 2, b, c + 2, d, K);
  }
  machine();
  for (const x of [4, 52]) p.box(x, 46, 5, 5, '#f4d9a0');
  p.g.drawImage(
    back ? keep('gullback' + f + shut, () => mirrored(gull(f, shut))) : keep('gull' + f + shut, () => gull(f, shut)),
    1,
    0,
  );
  p.r(23, 27, 2, 2, '#ff9d2e');
  p.r(32, 27, 2, 2, '#ff9d2e');
};
