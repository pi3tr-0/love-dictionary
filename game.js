{
  const $ = (id) => document.getElementById(id),
    el = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TIERS = ['common', 'rare', 'mythical'];
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (list) => list[rand(list.length)];
  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------- Notes ----------
  // Mistakes in notes.js only show on the computer the files are on, never on her site.
  const complain = (mistakes) => {
    console.warn('notes.js:\n' + mistakes.join('\n'));
    if (location.protocol !== 'file:') return;
    const box = document.createElement('pre');
    box.id = 'mistakes';
    box.textContent = 'Fix in notes.js (tap to hide)\n\n' + mistakes.join('\n');
    box.style.cssText =
      'position:fixed;inset:12px 12px auto;z-index:999;margin:0;padding:12px;max-height:50vh;overflow:auto;white-space:pre-wrap;background:#b3202a;color:#fff;font:14px/1.5 monospace';
    box.onclick = () => box.remove();
    document.body.append(box);
  };
  if (typeof MACHINES === 'undefined') {
    complain(["The file can't be read. Look for a missing quote, comma or bracket in the last thing you changed."]);
    throw new Error('notes.js did not load');
  }
  const mistakes = joinNotes(NOTES, MACHINES);
  if (mistakes.length) complain(mistakes);
  // Turn the rows in notes.js into objects, leaving out the sameAs ones. X notes are numbered
  // last, so the almanac has no gaps while they are hidden. A machine with no notes of its own
  // (surprise me) draws from all the others.
  const HOLDERS = MACHINES.filter((m) => m.rows.length);
  const everything = () => HOLDERS.flatMap((m) => m.live);
  for (const m of MACHINES) {
    if (!HOLDERS.includes(m)) {
      Object.defineProperty(m, 'live', { get: everything });
      continue;
    }
    const rows = [...m.rows.filter((n) => !n[3]), ...m.rows.filter((n) => n[3] === X)];
    const all = rows.map(([id, tier, text, x], i) => ({ id, tier, text, x: !!x, no: i + 1, m }));
    Object.defineProperty(m, 'live', { get: () => all.filter((n) => !n.x || saved.x) });
  }
  // Adding #peek to the address shows the full almanac without unlocking anything for real.
  const peek = () => location.hash === '#peek';

  // ---------- What she has already found ----------
  // On the real site (address ends in /<long key>/) the server keeps the list, so every
  // device shows the same almanac. Anywhere else it stays in this browser.
  // "unsent" holds notes found while offline until the server has them.
  const ONLINE = /^\/[\w-]{30,}\/$/.test(location.pathname);
  const KEY = 'love-gacha-2' + (ONLINE ? location.pathname : '');
  // "favs" are the notes she hearted. unsentFavs holds hearts added (true) or removed (false).
  let saved = { got: [], unsent: [], favs: [], unsentFavs: {}, x: START_WITH_X };
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.got)) saved = { ...saved, ...s };
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {}
  };
  const got = (n) => saved.got.includes(n.id);
  const faved = (n) => saved.favs.includes(n.id);
  function setFav(n, on) {
    saved.favs = saved.favs.filter((id) => id !== n.id);
    if (on) saved.favs.push(n.id);
    if (ONLINE) saved.unsentFavs[n.id] = on;
    save();
    sync();
  }

  let syncing = false,
    resync = false;
  async function sync() {
    if (!ONLINE) return;
    if (syncing) {
      resync = true;
      return;
    }
    syncing = true;
    try {
      do {
        resync = false;
        const sending = [...saved.unsent],
          hearts = { ...saved.unsentFavs };
        const news = sending.length || Object.keys(hearts).length;
        const res = await fetch('found', news ? { method: 'POST', body: JSON.stringify({ found: sending, favs: hearts }) } : {});
        if (!res.ok) throw new Error(res.status);
        const { who, found: list, favs } = await res.json();
        saved.unsent = saved.unsent.filter((id) => !sending.includes(id));
        saved.got = [...new Set([...list, ...saved.unsent])];
        for (const id in hearts) if (saved.unsentFavs[id] === hearts[id]) delete saved.unsentFavs[id];
        const changed = saved.unsentFavs,
          on = Object.keys(changed)
            .filter((id) => changed[id])
            .map(Number);
        saved.favs = [...new Set([...favs.filter((id) => !(id in changed)), ...on])];
        save();
        if ($('book').open) drawBook();
        if ($('testing').hidden !== (who !== 'test')) {
          $('testing').hidden = who !== 'test';
          layout();
        }
      } while (resync);
    } catch {
      /* offline: the notes stay in unsent and go out next time */
    }
    syncing = false;
  }
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });
  $('wipe').addEventListener('click', async () => {
    const res = await fetch('found', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) {
      saved.got = [];
      saved.unsent = [];
      saved.favs = [];
      saved.unsentFavs = {};
      save();
    }
  });

  // ---------- What a pull gives ----------
  function draw(m) {
    const open = (t) => m.live.some((n) => n.tier === t && !got(n));
    let tiers = TIERS.filter((t) => m.live.some((n) => n.tier === t));
    if (WHEN_TIER_IS_DONE === 'new' && tiers.some(open)) tiers = tiers.filter(open);
    // each tier is as likely as its share of the mood's notes
    const size = (t) => m.live.filter((n) => n.tier === t).length;
    let x = Math.random() * tiers.reduce((s, t) => s + size(t), 0);
    const tier = tiers.find((t) => (x -= size(t)) < 0) || tiers[0];
    const list = m.live.filter((n) => n.tier === tier),
      fresh = list.filter((n) => !got(n));
    return pick(fresh.length ? fresh : list.filter((n) => n !== prize || list.length === 1));
  }

  // Every drawing that counts as the mood's icon.
  const icons = (m) => [m.icon, ...(m.alsoIcon || [])];

  // The three icons for a tier. Two of the mood's icons with a gap between them would look
  // like an almost-win, so a common never shows that, and never shows two matching fillers.
  function faces(m, tier) {
    const I = () => pick(icons(m)),
      f = shuffle(m.fillers);
    if (tier === 'mythical') return [I(), I(), I()];
    if (tier === 'rare') return Math.random() < 0.5 ? [I(), I(), f[0]] : [f[0], I(), I()];
    return shuffle(f.length < 3 || Math.random() < 0.6 ? [I(), f[0], f[1]] : f.slice(0, 3));
  }

  const strip = (m) => [...icons(m), ...m.fillers];

  // ---------- The big machine: lever, reels, win, capsule, note ----------
  const TICK = 1 / 24,
    DOME = 34,
    BALL = 5.6;
  const big = { state: 'idle', u: 0, tick: 0, lever: 0, hot: null, drop: null, bits: [], reels: [], ox: 28 };
  // a neat pile to start with; it only tumbles once the lever has been pulled
  big.balls = [
    [8, 27, 'common'],
    [19, 28, 'rare'],
    [30, 27, 'common'],
    [41, 28, 'mythical'],
    [13, 18, 'mythical'],
    [24, 17, 'common'],
    [35, 18, 'rare'],
    [19, 8, 'rare'],
    [30, 8, 'common'],
  ].map(([x, y, t]) => ({ x: x + 5.5, y: y + 5.5, px: x + 5.5, py: y + 5.5, t }));
  // capsules in the dome are circles with gravity, kept inside the glass
  const tumble = (m) => {
    const b = m.balls;
    for (const q of b) {
      const vx = (q.x - q.px) * 0.96,
        vy = (q.y - q.py) * 0.96;
      q.px = q.x;
      q.py = q.y;
      q.x += vx;
      q.y += vy + 0.12;
    }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < b.length; i++)
        for (let j = i + 1; j < b.length; j++) {
          const p = b[i],
            q = b[j],
            dx = q.x - p.x,
            dy = q.y - p.y,
            d = Math.hypot(dx, dy) || 0.01;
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
  const kick = (m, f) =>
    m.balls.forEach((b) => {
      b.px = b.x - (Math.random() - 0.5) * f;
      b.py = b.y + Math.random() * f;
    });
  // gold sparkles for a mythical
  const sparks = (p, m) =>
    m.bits.forEach((b) => {
      if (b.life <= 0) return;
      const x = Math.round(b.x),
        y = Math.round(b.y),
        c = b.life % 6 < 3 ? '#fff6c4' : '#ffc72e';
      p.r(x, y, 1, 1, '#fff');
      if (b.life > 8) {
        p.r(x - 1, y, 3, 1, c);
        p.r(x, y - 1, 1, 3, c);
      }
    });
  const restReels = () => {
    const s = strip(mood);
    big.reels = faces(mood, 'common').map((f) => ({ strip: s, pos: s.indexOf(f) * PITCH }));
    big.hot = big.drop = null;
  };
  // The note is chosen first, and the reels then stop on icons that match its tier.
  let prize = null,
    isNew = false;
  function pull(m) {
    const note = draw(mood),
      shown = faces(mood, note.tier),
      icon = (f) => icons(mood).includes(f);
    m.note = note;
    m.state = 'rolling';
    m.u = 0;
    m.kicks = 0;
    m.drop = m.hot = null;
    m.bits = [];
    m.out = false;
    // if the first two match, the last reel takes its time
    const s = m.reels[0].strip,
      full = PITCH * s.length,
      late = icon(shown[0]) && icon(shown[1]) ? 0.9 : 0,
      won = note.tier != 'common';
    m.wins = won ? [0, 1, 2].filter((i) => icon(shown[i])) : null;
    m.spins = shown.map((f, i) => {
      const a = m.reels[i].pos % full,
        b = s.indexOf(f) * PITCH;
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
  function advance(m) {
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
    if (u > 0.24 && u < m.stopAt && (u - 0.24) / 0.3 > m.kicks) {
      m.kicks++;
      kick(m, 2.4);
    }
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
        landed();
      }
    }
  }

  // Extra gold sparkle around the note while it grows out of a mythical capsule. It bursts from
  // the note's edges, leaves the words clear, and is gone after about three seconds.
  function burst(veil, note, scale = 3) {
    if (calm) return;
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      w = (c.width = Math.ceil(veil.clientWidth / scale)),
      h = (c.height = Math.ceil(veil.clientHeight / scale));
    c.className = 'glow';
    c.style.cssText = `position:absolute;left:0;top:0;margin:0;width:${w * scale}px;height:${h * scale}px;pointer-events:none;z-index:2`;
    veil.append(c);
    const bits = [],
      colors = ['#ffc72e', '#ffe27a', '#fff6c4'];
    let begin = 0,
      last = 0,
      made = 0;
    const plus = (x, y, s, k) => {
      g.fillStyle = k;
      g.fillRect(x - s, y, 2 * s + 1, 1);
      g.fillRect(x, y - s, 1, 2 * s + 1);
      g.fillStyle = '#fff';
      g.fillRect(x, y, 1, 1);
      if (s > 2) {
        g.fillRect(x - 1, y, 3, 1);
        g.fillRect(x, y - 1, 1, 3);
      }
    };
    const frame = (ms) => {
      if (!c.isConnected) return;
      begin ||= ms;
      const t = (ms - begin) / 1000,
        dt = Math.min(0.05, (ms - (last || ms)) / 1000);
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
        if (b.fast) {
          b.vx *= 1 - 1.6 * dt;
          b.vy = b.vy * (1 - 1.6 * dt) + 45 * dt;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const x = Math.round(b.x),
          y = Math.round(b.y);
        if (x > L + 3 && x < R - 3 && y > U + 3 && y < D - 3) continue;
        const left = 1 - b.age / b.life,
          shine = Math.floor(((b.age * 9 + b.beat) % 1) * 2);
        plus(x, y, Math.max(0, Math.min(b.size, Math.ceil(left * 4)) - shine), b.k);
      }
      if (alive || due < 200) requestAnimationFrame(frame);
      else c.remove();
    };
    requestAnimationFrame(frame);
  }

  // ---------- Drawing the screens ----------
  const PALE = { a: '#f4d35e', d: '#c79a26', l: '#fff2ad', trim: ['#fdf6dc', '#cdb98a', '#ffffff'] },
    S = 3;
  const shift = (p, dx, dy) => ({
    g: p.g,
    r: (x, y, ...a) => p.r(x + dx, y + dy, ...a),
    img: (c, x, y) => p.g.drawImage(c, x + dx, y + dy),
    box: (x, y, ...a) => p.box(x + dx, y + dy, ...a),
    map: (x, y, ...a) => p.map(x + dx, y + dy, ...a),
  });

  // ---------- The bridge scene at any size: b is the top of the table ----------
  const bigBridge = (p, w, b, towerTop) => {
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
        const k = (x - cx) / half,
          edge = (low - top) / 70;
        return x < T1 ? top + (T1 - x) * edge : x > T2 ? top + (x - T2) * edge : low - (low - top) * k * k;
      };
    for (let x = 0; x < w; x += 4) {
      const y = Math.round(cy(x));
      if (y < deck) p.r(x, y, 1, deck - y, '#7fa6c8');
    }
    for (let x = 0; x < w; x++) {
      const y = Math.round(cy(x)),
        y2 = Math.round(cy(x + 1));
      if (y < deck) p.r(x, Math.min(y, y2), 1, Math.abs(y2 - y) + 2, D);
    }
    for (const c of [T1, T2]) {
      for (const o of [-10, 6]) {
        p.r(c + o - 1, top + 1, 6, b - 20 - top, K);
        p.r(c + o, top + 1, 4, b - 20 - top, B);
        p.r(c + o, top + 1, 1, b - 20 - top, L);
        p.r(c + o + 3, top + 1, 1, b - 20 - top, D);
      }
      for (let y = top + 10; y < deck - 12; y += 14) {
        line(p, c - 6, y, c + 5, y + 12, D);
        line(p, c + 5, y, c - 6, y + 12, D);
        p.r(c - 6, y + 13, 12, 1, B);
      }
      p.r(c - 12, top - 3, 25, 5, K);
      p.r(c - 11, top - 2, 23, 3, B);
      p.r(c - 11, top - 2, 23, 1, L);
      p.r(c - 6, top + 2, 12, 6, B);
      p.r(c - 4, top + 5, 8, 3, '#8fd0f2');
      p.r(c - 3, top + 4, 6, 1, '#8fd0f2');
      for (const o of [-9, 7]) {
        p.r(c + o, top - 5, 3, 2, K);
        disc(p, c + o + 1, top - 7, 2, K);
        disc(p, c + o + 1, top - 7, 1, L);
      }
      p.box(c - 14, b - 20, 29, 11, '#c9bda6');
      p.r(c - 13, b - 13, 27, 3, '#a4967d');
    }
    p.r(0, deck, w, 14, K);
    p.r(0, deck + 1, w, 2, L);
    p.r(0, deck + 3, w, 10, '#a9cbe4');
    for (let x = 0; x < w; x += 8) {
      line(p, x, deck + 3, x + 4, deck + 12, B);
      line(p, x + 4, deck + 12, x + 8, deck + 3, B);
    }
    p.r(0, deck + 11, w, 2, B);
  };
  // the bridge's braces on their own, so the train can pass behind them on the lower level
  const braces = (p, w) => {
    const B = '#4f7fae';
    for (let x = 0; x < w; x += 8) {
      line(p, x, 0, x + 4, 9, B);
      line(p, x + 4, 9, x + 8, 0, B);
    }
    p.r(0, 8, w, 2, B);
  };
  // every 20 seconds a silver subway train crosses from right to left, the other way from the cab
  const CAR = 36,
    CARS = 4,
    car = (p, x, front) => {
      p.r(x, 0, CAR - 2, 9, K);
      p.r(x + 1, 1, CAR - 4, 7, '#eef1f6');
      p.r(x + 1, 6, CAR - 4, 2, '#9aa3b8');
      for (let i = 0; i < 4; i++) p.r(x + 4 + i * 7 + (i > 1 ? 1 : 0), 2, 5, 3, '#2b3a63');
      p.r(x + CAR - 2, 5, 2, 2, K);
      if (front) {
        p.r(x + 1, 2, 2, 3, '#ff9d2e');
        p.r(x + 1, 6, 2, 1, '#fff2ad');
      }
    };
  const train = (p, w, b, over) => {
    const x = w - Math.round((now % 20) * 78);
    if (x < -CAR * CARS) return;
    p.g.drawImage(
      keep('subway', () =>
        grid(CAR * CARS, 9, (q) => {
          for (let i = 0; i < CARS; i++) car(q, i * CAR, !i);
        }),
      ),
      x,
      b - 49,
    );
    p.g.drawImage(over, 0, b - 49);
  };
  // every 24 seconds three gulls cross the sky
  const GULL = [
    [
      '.....KK.........',
      '.....KGK........',
      '.....KWGK.......',
      '......KWWK.KKK..',
      '.KKKKKKWWWKWWWK.',
      'KGWWWWWWWWWWKWOO',
      '.KKWWWWWWWWWKK..',
      '...KKKKKKKKK....',
    ],
    ['', '', '', '...........KKK..', '.KKKKKKKKKKWWWK.', 'KGWWGGGGGGWWKWOO', '.KKWWWWWWWWWKK..', '...KKKKKKKKK....'],
    [
      '',
      '',
      '',
      '...........KKK..',
      '.KKKKKKKKKKWWWK.',
      'KGWWWWWWWWWWKWOO',
      '.KKWWGGGGWWWKK..',
      '...KKGGGGKKK....',
      '....KGGGK.......',
      '....KGGK........',
      '....KKK.........',
    ],
  ];
  const gulls = (p, w, b) => {
    const x = Math.round(((now + 10) % 24) * 36) - 20,
      y = Math.max(34, Math.round((b - 88) * 0.42));
    if (x > w + 60) return;
    for (const [i, dx, dy] of [
      [0, 0, 0],
      [1, -25, 10],
      [2, -49, -3],
    ]) {
      const f = [0, 1, 2, 1][step(0.8, 4, i * 0.3)];
      p.g.drawImage(
        keep('smallgull' + f, () => grid(16, 11, (q) => q.map(0, 0, GULL[f], { K, W: '#fffdf5', G: '#b9b4d0', O: '#ff9d2e' }))),
        x + dx,
        y + dy + Math.round(1.5 * wave(3, i * 0.3)),
      );
    }
  };
  const table = (p, w, h, b) => {
    p.r(0, b, w, h - b, '#8a5c38');
    p.r(0, b, w, 1, K);
    p.r(0, b + 1, w, 2, '#b98252');
    for (let y = b + 10; y < h - 6; y += 8) p.r(0, y, w, 1, '#744a2b');
    p.r(0, h - 6, w, 1, K);
    p.r(0, h - 5, w, 5, '#5e3a20');
  };
  let w = 132,
    h = 186,
    screen = 'home',
    side = false,
    rows = false,
    mx = 28,
    mood = MACHINES[0],
    lift = 0;
  // where things stand on the home screen
  let H = {};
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
            const big = w > 380,
              low = h > 240 ? 0 : -8,
              out = Math.max(0, Math.min(46, ((w - 467) / 3) | 0));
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
  // invisible buttons over the ball, the cups, the tickets and the necklace
  const propBox = {
    ball: () => [H.ball - 20, H.ballY - 38, 42, 41],
    cheers: () => [H.cup - 2, H.b + H.set - 39, 43, 43],
    tickets: () => (H.tix ? [H.tix, H.tixY, 40, 25] : [0, 0, 0, 0]),
    cards: () => (H.dog ? [H.cards, H.cardsY, 45, 27] : [0, 0, 0, 0]),
    dog: () => (H.dog ? [H.dog, H.b - 43, 46, 60] : [0, 0, 0, 0]),
    mags: () => (H.mags ? [H.mags, H.magsY - 74, 46, 75] : [0, 0, 0, 0]),
    diamond: () => {
      const [a, b] = chain(H, w);
      return [H.neck - a - 3, H.neckY - b - 3, 2 * a + 8, 2 * b + 25];
    },
  };
  const props = Object.fromEntries(
    Object.entries({
      mags: 'magazine',
      ball: 'basketball',
      cheers: 'coke and diet coke',
      tickets: 'game tickets',
      cards: 'playing cards',
      dog: 'dog',
      diamond: 'diamond necklace',
    }).map(([k, name]) => {
      const b = el('button', 'prop');
      b.type = 'button';
      b.setAttribute('aria-label', name);
      b.onclick = () => {
        if (calm && k != 'diamond' && k != 'cards') return;
        if (!(playing[k] < ACT[k].again)) playing[k] = 0;
      };
      $('home').append(b);
      return [k, b];
    }),
  );
  // ---------- Things to tap on the pull screen ----------
  const rollSpots = () => {
    const out = Math.min(70, Math.max(0, ((w - 132) / 3) | 0));
    return {
      fern: Math.min(mx + 90 + out, Math.max(mx + 81, w - 29)),
      mags: side ? (mx + 36 + out / 2) | 0 : mx - 28 - out,
      dog: mx - 28 + ((out / 2) | 0),
    };
  };
  // the magazine stays open until it is tapped again. k is how far open it is
  const issue = { open: false, k: 0 };
  let leaves = [];
  const shakeFern = () => {
    if (calm) return;
    const f = h - lift;
    for (let i = 0; i < 5; i++)
      leaves.push({
        x: rollSpots().fern - 13 + Math.random() * 26,
        y: f - 54 + Math.random() * 12,
        to: f - 21 + Math.random() * 9,
        t: -Math.random() * 0.35,
        way: Math.random() * 7,
        c: ['#58b368', '#3c944e', '#7ccb7a'][i % 3],
      });
    leaves = leaves.slice(-40);
  };
  // a leaf sways down to the table, rests there and fades
  const FALL = 22,
    REST = 0.9,
    FADE = 0.6;
  const dropLeaves = (p) => {
    for (const l of leaves) {
      if (l.t < 0) continue;
      const lands = (l.to - l.y) / FALL,
        t = Math.min(l.t, lands),
        x = Math.round(l.x + 4 * Math.sin(l.way + t * 3.4)),
        y = Math.round(l.y + t * FALL),
        tilt = l.t < lands && Math.sin(l.way + t * 6.8) > 0;
      p.g.globalAlpha = Math.ceil(4 * Math.min(1, Math.max(0, (lands + REST + FADE - l.t) / FADE))) / 4;
      p.r(x, y, 3, 1, l.c);
      p.r(tilt ? x + 1 : x - 1, y + (tilt ? -1 : 1), 3, 1, '#1f5c33');
      p.g.globalAlpha = 1;
    }
  };
  const playRoll = (dt) => {
    issue.k = calm ? +issue.open : Math.min(1, Math.max(0, issue.k + (issue.open ? dt : -dt) / 0.5));
    for (const l of leaves) l.t += dt;
    leaves = leaves.filter((l) => l.t < (l.to - l.y) / FALL + REST + FADE);
  };
  const rollBox = {
    fern: () => {
      const x = rollSpots().fern,
        a = Math.max(x - 15, mx + 74);
      return [a, h - lift - 66, x + 16 - a, 48];
    },
    mags: () => [rollSpots().mags + 1, h - lift - 45, 28, 43],
    pup: () => [rollSpots().dog + 89, h - lift - 33, 22, 25],
  };
  const rollProps = Object.fromEntries(
    Object.entries({ fern: 'plant', mags: 'magazine', pup: 'dog' }).map(([k, name]) => {
      const b = el('button', 'prop');
      b.type = 'button';
      b.setAttribute('aria-label', name);
      if (k == 'mags') b.setAttribute('aria-expanded', false);
      b.onclick = () => {
        if (k == 'mags') {
          issue.open = !issue.open;
          b.setAttribute('aria-expanded', issue.open);
          return;
        }
        if (playing[k] < ACT[k].again) return;
        playing[k] = 0;
        if (k == 'fern') shakeFern();
      };
      $('roll').append(b);
      return [k, b];
    }),
  );
  const birdTail = () => grid(9, 5, (p) => p.map(0, 0, ['KWWWWWK..', '.KWWWWK..', '..KWWWK..', '...KWWK..', '....KKK..'], { K, W: '#fffdf5' })),
    tail = () => {
      const c = birdTail();
      c.className = 'tail';
      return c;
    };
  const shout = el('p', 'shout');
  shout.setAttribute('role', 'status');
  shout.hidden = true;
  $('home').append(shout);
  // what sits on the canvas in real text follows along: the cards' bubble, and the words on the magazine while it is shut
  const homeWords = () => {
    const said = playing.cards !== undefined;
    if (said == shout.hidden) {
      shout.hidden = !said;
      shout.replaceChildren();
      if (said) shout.append(el('span', '', 'bullshit!'), tail());
    }
  };
  const drawScene = () => {
    if (screen == 'home') {
      homeWords();
      const c = keep('phome' + w + ',' + h, () => {
        let q;
        const c = grid(w, h, (p) => {
          q = p;
        });
        c.p = q;
        return c;
      });
      homeScene(c.p, w, h, H);
      $('scene').getContext('2d').drawImage(c, 0, 0);
      return;
    }
    if (screen == 'moods') {
      const c = keep('phome' + w + ',' + h, () => {
        let q;
        const c = grid(w, h, (p) => {
          q = p;
        });
        c.p = q;
        return c;
      });
      sunsetRoad(c.p, w, h, R);
      $('scene').getContext('2d').drawImage(c, 0, 0);
      return;
    }
    const cv = $('scene'),
      f = h - lift,
      b = f - 46,
      low = f - 186,
      key = [w, h, lift].join();
    const p0 = keep('p' + key, () => {
        let q;
        const c = grid(w, h, (p) => {
          q = p;
        });
        c.p = q;
        return c;
      }),
      p = p0.p;
    p.r(0, 0, w, h, '#8fd0f2');
    p.r(0, b - 88, w, 44, '#b4e1f7');
    p.r(0, b - 54, w, 40, '#d6effa');
    const d = Math.round(now * 4.125);
    for (let i = 0; i * 66 < w + 66; i++)
      for (const [a, y, f] of [
        [8, 0.12, 1],
        [41, 0.27, 1],
        [22, 0.44, 0],
      ]) {
        const x = ((i * 66 + a + d) % (Math.ceil((w + 66) / 66) * 66)) - 30,
          Y = Math.round(20 + (b - 110) * y);
        if ((f || i % 2) && (i * 5 + a) % 7 < 5) {
          p.r(x, Y, 22, 5, '#fff');
          p.r(x + 5, Y - 3, 11, 3, '#fff');
        }
      }
    p.g.drawImage(
      keep('b' + key, () => grid(w, h, (q) => bigBridge(q, w, b, Math.max(26, Math.min(b - 107, b - 52 - Math.round(h * 0.38)))))),
      0,
      0,
    );
    train(
      p,
      w,
      b,
      keep('b' + key + 'x', () => grid(w, 10, (q) => braces(q, w))),
    );
    gulls(p, w, b);
    chase(shift(p, 0, b - 145), Math.max(160, w + 40));
    table(p, w, h, b);
    const m = big,
      y = f - 116;
    p.r(mx - 2, f - 9, 66, 3, 'rgba(20,10,25,.35)');
    drawMachine(p.g, mx, y, PALE, {
      dome: DOME,
      base: 24,
      lever: m.lever,
      reels: m.reels,
      balls: m.balls,
      drop: m.drop,
      hot: m.hot,
      t: m.tick,
      lit: m.hot ? 'win' : Math.floor(now * 22.5),
    });
    gem(p, mx + 24, y - 11, '#ffd93b', '#fff7c2', '#e0a800');
    const spot = rollSpots(),
      rustle = playing.fern;
    fern(p, spot.fern, f - 36, rustle === undefined ? 0 : 1.2 * Math.sin(rustle * 28) * (1 - rustle / ACT.fern.ends));
    // near the edge of a small screen the stack moves over as it opens, so its cover has somewhere to go
    const wide = ease(issue.k);
    mags(shift(p, spot.mags + Math.round(wide * Math.max(0, 15 - spot.mags)), low), wide);
    dropLeaves(p);
    const dog = shift(p, spot.dog, low);
    crested(dog, 90, 155, calm && playing.pup !== undefined ? 0 : playing.pup);
    if (playing.pup === undefined && blink(0.45)) for (const x of [95, 101]) dog.r(x, 161, 2, 1, '#d9a79a');
    m.ox = mx;
    sparks(shift(p, 0, low), m);
    cv.getContext('2d').drawImage(p0, 0, 0);
  };

  // the road runs along the bottom, so the sky is free for the birds. Beside the fifth bird on phones, in the middle elsewhere
  let R = { F: 150, bx: 70, sx: 70, sr: 40 };
  const roadSpots = (per) => {
    const F = h - 11,
      phone = per == 2;
    R = { F, bx: !rows || !calm ? w >> 1 : phone ? w - 36 : Math.round(w * 0.83), sx: w >> 1, sr: phone && rows ? 40 : Math.min(48, F - 60) };
  };

  // ---------- Sizes ----------
  // the whole page shrinks and grows with the window, with no steps. Each form has a size it was drawn at and is scaled to fit.
  // Only when its text would get too small to read does the next form, with fewer things side by side, take over
  let VW = 390,
    VH = 844,
    ph = true;
  const FORMS = { wide: [1400, 800], middle: [800, 760], phone: [390, 640] };
  const fit = () => {
    const W = innerWidth,
      H = innerHeight,
      k = (f) => Math.min(W / FORMS[f][0], H / FORMS[f][1]),
      tall = H > W * 1.2;
    const q =
      !tall && k('wide') >= 0.6
        ? k('wide')
        : k('middle') >= (tall ? 0.65 : 0.5)
          ? k('middle')
          : W >= 400 && W > H * 1.05
            ? 0.5
            : Math.max(k('phone'), W / 599);
    VW = W / q;
    VH = H / q;
    const b = document.body,
      c = b.classList;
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
  function layout() {
    fit();
    w = Math.ceil(VW / S);
    h = Math.ceil(VH / S);
    const cv = $('scene');
    cv.width = w;
    cv.height = h;
    cv.style.width = w * S + 'px';
    cv.style.height = h * S + 'px';
    for (const k in kept) if (/^([pb]|h|phome|sky|cl)\d/.test(k)) delete kept[k];
    side = VH < 720 && VW > 800;
    lift = screen == 'roll' ? 8 : 0;
    mx = Math.round(w / 2) - 31;
    homeSpots();
    ph = VW <= 600;
    rows = VW - 16 < 5 * birdBox(S).w;
    document.body.classList.toggle('rows', rows);
    {
      const m = $('mag').style;
      m.left = H.mx * S + 'px';
      m.bottom = (h - H.my - H.mh) * S + 'px';
      m.width = H.mw * S + 'px';
      m.height = (H.mh - 3) * S + 'px';
    }
    for (const [k, prop, box] of [
      ...Object.keys(props).map((k) => [k, props[k], propBox]),
      ...Object.keys(rollProps).map((k) => [k, rollProps[k], rollBox]),
    ]) {
      const [x, y, a, b] = box[k](),
        o = prop.style;
      prop.hidden = !a;
      o.left = x * S + 'px';
      o.bottom = (h - y - b) * S + 'px';
      o.width = a * S + 'px';
      o.height = b * S + 'px';
    }
    shout.style.left = (H.cards + 22) * S + 'px';
    shout.style.bottom = (h - H.cardsY + 1) * S + 'px';
    const five = $('five').style;
    roadSpots(ph ? 2 : 3);
    const z = !rows ? S : calm ? (ph ? 1.5 : 2) : air(),
      per = Math.max(1, Math.min(ph ? 2 : 3, Math.floor((VW - 16) / birdBox(z).w)));
    document.body.classList.toggle('fly', rows && !calm);
    five.setProperty('--col', Math.min((VW - 16) / per, 300) + 'px');
    five.setProperty('--drop', rows ? '0px' : Math.max(0, Math.min(150, VH - 33 - 144 - FLY_H * S - 46 - 120)) + 'px');
    five.maxWidth = rows ? per * 300 + 'px' : '';
    minis.forEach((m) => {
      m.cv.style.width = FLY_W * z + 'px';
      if (!rows || calm) m.cv.parentNode.style.cssText = '';
    });
    const L = $('lever').style;
    // tapping the machine pulls it, and so does a second piece on its right that covers only the lever
    L.left = mx * S + 'px';
    L.bottom = (8 + lift) * S + 'px';
    L.width = 61 * S + 'px';
    L.height = 108 * S + 'px';
    $('stick').style.cssText = `left:${(mx + 61) * S}px;bottom:${(45 + lift) * S}px;width:${16 * S}px;height:${46 * S}px`;
  }

  // ---------- Five machines ----------
  const pen = (g) => ({
    r: (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    box(x, y, w, h, c) {
      this.r(x + 1, y, w - 2, h, K);
      this.r(x, y + 1, w, h - 2, K);
      this.r(x + 1, y + 1, w - 2, h - 2, c);
    },
    g,
  });
  const minis = MACHINES.map((m, i) => {
    const b = el('button'),
      cv = el('canvas'),
      tail = birdTail();
    b.type = 'button';
    cv.width = FLY_W;
    cv.height = FLY_H;
    tail.className = 'tail';
    b.append(el('span', '', m.label), tail, cv);
    b.onclick = () => {
      mood = m;
      go('roll');
    };
    $('five').append(b);
    return { cv, strip: strip(m), i };
  });
  // ---------- Birds on screens too narrow for all five ----------
  // Nothing here is a fixed screen size. The room one bird needs is measured (its art, or its bubble if that is wider),
  // and the largest size and arrangement that fit the free sky are used, with at most three birds at a time.
  // Every bird has a spot of its own, and its own clock and way in and out, so they can't cross, and holding one
  // (hover or keyboard focus) leaves the others flying
  const GAP = 12;
  let BOB = 6;
  const bubble = document.createElement('canvas').getContext('2d');
  const birdBox = (z) => {
    BOB = ph ? S : 2 * S;
    const f = ph ? 10 : 12;
    bubble.font = f + 'px ' + getComputedStyle($('five')).fontFamily;
    const text = Math.max(...MACHINES.map((m) => bubble.measureText(m.label).width));
    return { w: Math.ceil(Math.max(text + (ph ? 22 : 28), FLY_W * z)) + GAP, h: Math.ceil(FLY_H * z) + (ph ? 46 : 52) + 2 * BOB + S + 1 };
  };
  // how many spots side by side in each row, from the top down
  // zigzag is for phones: right, left, right, each starting halfway down the one before, so a bubble sits beside the machine above it
  const FLOCKS = { row: [5], five: [3, 2], line: [3], column: [1, 1, 1], corner: [2, 1], zigzag: [1, 1, 1], pair: [2], stack: [1, 1], one: [1] };
  let sky = null,
    seats = [],
    resting = [];
  const canHover = matchMedia('(hover:hover)');
  const soft = (t) => 1 - Math.pow(1 - t, 3);
  const air = () => {
    const top = 84,
      room = (R.F - 54) * S - top,
      order = ['line', 'column', 'corner', 'pair', 'stack', 'one'],
      sizes = ph ? [1.5, 4 / 3, 1.2, 1] : [3, 2.75, 2.5, 2.25, 2, 1.75, 1.5];
    // all five stay in the air, in a row or three over two, wherever they fit
    const fits = (k, z) => {
      const b = birdBox(z),
        l = FLOCKS[k];
      if (k == 'zigzag') return VW >= 1.5 * b.w + (FLY_W * z) / 2 && 2 * b.h <= room;
      return Math.max(...l) * b.w <= VW && l.length * b.h <= room;
    };
    let kind = 'one',
      z = sizes[sizes.length - 1];
    pick: for (const set of [ph ? [] : ['row', 'five'], ph ? ['column', 'zigzag'] : order.slice(0, 3), order.slice(3, 5), ['one']])
      for (const a of sizes)
        for (const k of set)
          if (fits(k, a)) {
            kind = k;
            z = a;
            break pick;
          }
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
        const q = lanes[lane],
          cw = VW / q,
          free = cw - b.w;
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
  const flyOn = (dt) => {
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
    const e = soft(Math.min(1, t / WING)),
      out = t > stay - WING ? Math.pow((t - stay + WING) / WING, 2) : 0;
    return {
      x: from.x + (to.x - from.x) * e + (away.x - to.x) * out,
      y: from.y + (to.y - from.y) * e + (away.y - to.y) * out,
      busy: e < 1 || out > 0,
      back: sky.zig && (turn ? out > 0 : e < 1),
    };
  };
  const paintMinis = () =>
    minis.forEach(({ cv, strip, i }) => {
      const fly = document.body.classList.contains('fly'),
        at = fly && flight(i),
        b = cv.parentNode;
      if (fly) {
        b.style.visibility = at ? 'visible' : 'hidden';
        if (!at) return;
      }
      const g = cv.getContext('2d'),
        t = Math.floor(now * 6) + i * 7,
        f = step(at && at.busy ? 0.4 : 0.8, 4, i * 0.37),
        p = pen(g);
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

  // ---------- Going from screen to screen ----------
  // a waiting capsule can only be opened: the dictionary would give its note away
  const lock = () => {
    const busy = ['rolling', 'open'].includes(big.state),
      ready = big.state == 'ready';
    $('lever').disabled = busy;
    $('lever').setAttribute('aria-label', ready ? 'Open the capsule' : 'Pull the lever');
    for (const b of [$('toBook'), ...document.querySelectorAll('.xt')]) b.disabled = busy || ready;
  };
  function show(s) {
    big.state = 'idle';
    big.lever = 0;
    big.bits = [];
    big.drop = big.hot = null;
    if (s == 'moods') seats = [];
    if (s == 'roll') {
      restReels();
      issue.open = false;
      issue.k = 0;
      rollProps.mags.setAttribute('aria-expanded', false);
      leaves = [];
    }
    screen = s;
    document.body.dataset.screen = s;
    for (const k of ['home', 'moods', 'roll']) $(k).hidden = k != s;
    $('back').hidden = s == 'home';
    $('bar').classList.toggle('low', s == 'home');
    layout();
    lock();
  }
  function go(s) {
    try {
      history.pushState({ screen: s, mood: mood.id }, '');
    } catch {}
    show(s);
  }
  addEventListener('popstate', (e) => {
    document.querySelector('.veil')?.remove();
    $('book').close();
    mood = MACHINES.find((m) => m.id == e.state?.mood) || mood;
    show(e.state?.screen || 'home');
  });
  $('back').onclick = () => go(screen == 'roll' ? 'moods' : 'home');
  $('start').onclick = () => go('moods');
  $('start').prepend(
    grid(9, 11, (p) => {
      for (let i = 0; i < 6; i++) p.r((i * 1.6) | 0, i, 2, 11 - 2 * i, K);
    }),
  );

  // ---------- Hearts and the note card ----------
  // Her page never names the tiers, it only shows their colours.
  const COLOR_NAME = { common: 'blue', rare: 'red', mythical: 'gold' };
  const heartArt = (on) => grid(11, 10, (p) => p.map(0, 0, SYM.heart, on ? PAL : { K: INK, W: '#fffaf0', R: '#fffaf0', r: '#e3d3da' }));
  const heart = (b, n, z, after) => {
    const set = () => {
      const on = faved(n),
        c = heartArt(on);
      c.style.width = 11 * z + 'px';
      b.setAttribute('aria-label', 'favorite');
      b.setAttribute('aria-pressed', on);
      b.replaceChildren(c);
    };
    b.type = 'button';
    b.onclick = () => {
      setFav(n, !faved(n));
      set();
      after?.();
    };
    set();
    return b;
  };
  const copy = (c) => {
    const k = el('canvas');
    k.width = c.width;
    k.height = c.height;
    k.getContext('2d').drawImage(c, 0, 0);
    return k;
  };
  const pad = (n) => String(n.no).padStart(3, '0');
  const start = () => {
    if (['rolling', 'open'].includes(big.state)) return;
    if (big.state == 'ready') return opened();
    pull(big);
    lock();
    $('live').textContent = 'Rolling';
  };
  $('lever').onclick = $('stick').onclick = start;
  // Opens over the machine after a pull, or over the almanac when a card there is tapped.
  function showNote(n, foot, pulled) {
    const veil = el('dialog', pulled ? 'veil' : 'veil still'),
      note = el('div', 'note'),
      card = el('div', 'card'),
      head = el('h2', '', 'Composure'),
      no = el('span', 'no', pad(n)),
      inside = el('div', 'in'),
      row = el('div', 'row'),
      surprise = pulled && !HOLDERS.includes(mood);
    no.append(copy(capsule(n.tier)));
    head.append(no);
    inside.append(
      el('p', 'why', surprise ? 'a surprise for you' : `read this ${n.m.label}`),
      el('p', n.text.length < 90 ? 'words short' : 'words', n.text),
      el('p', 'foot', foot),
    );
    card.append(head, inside);
    const shut = () => {
      veil.remove();
      if (!pulled) return;
      big.state = 'done';
      big.drop = big.hot = null;
      lock();
    };
    const close = el('button', 'btn shut', 'close');
    close.onclick = shut;
    veil.addEventListener('cancel', (e) => {
      e.preventDefault();
      shut();
    });
    const buttons = [
      heart(el('button', 'btn heart'), n, 3, () => {
        if ($('book').open) drawBook();
      }),
      close,
    ];
    buttons[0].hidden = !got(n);
    if (pulled) {
      const again = el('button', 'btn', 'roll again');
      again.onclick = () => {
        shut();
        start();
      };
      buttons.unshift(again);
      const up = halfCapsule(n.tier),
        down = halfCapsule(n.tier, true);
      up.className = 'up';
      down.className = 'down';
      veil.append(up, down);
    }
    row.append(...buttons);
    note.append(card, row);
    veil.append(note);
    veil.setAttribute('aria-label', 'note ' + pad(n));
    document.body.append(veil);
    veil.showModal();
    buttons[pulled ? 0 : 1].focus({ preventScroll: true });
    if (pulled && n.tier == 'mythical') burst(veil, note);
  }
  const landed = () => {
    $('live').textContent = 'A capsule is waiting. Tap the machine to open it.';
    lock();
  };
  const opened = () => {
    big.state = 'open';
    $('live').textContent = 'You got a note.';
    lock();
    showNote(prize, isNew ? 'new in your love dictionary' : 'already in your love dictionary', true);
  };

  // ---------- Almanac ----------
  const has = (n) => got(n) || peek(),
    count = (l) => l.filter(has).length;
  // favorites come newest first
  const favorites = () =>
    everything()
      .filter((n) => faved(n) && has(n))
      .sort((a, b) => saved.favs.indexOf(b.id) - saved.favs.indexOf(a.id));
  let tab = 0,
    only = null;
  const coverArt = () =>
    grid(104, 132, (p) => {
      p.r(0, 0, 104, 132, '#d9455f');
      p.r(0, 0, 104, 37, '#fff');
      p.g.fillStyle = '#d9455f';
      p.g.font = '12px "Minecraft Standard"';
      // whole-number positions keep every dot of the letters on whole pixels
      p.g.fillText('my love', 52 - (p.g.measureText('my love').width >> 1), 15);
      p.g.fillText('dictionary', 52 - (p.g.measureText('dictionary').width >> 1), 33);
      const d = p.g.getImageData(0, 0, 104, 37);
      for (let i = 0; i < d.data.length; i += 4) {
        const on = d.data[i + 1] < 150;
        d.data.set(on ? [217, 69, 95, 255] : [255, 255, 255, 255], i);
      }
      p.g.putImageData(d, 0, 0);
      p.map(
        8,
        44,
        ['.##..###.', '###..#.#.', '.##..#.#.', '.##..#.#.', '.##..#.#.', '####.###.'].flatMap((r) =>
          Array(4).fill([...r].map((c) => c.repeat(4)).join('')),
        ),
        { '#': '#ffe28a' },
      );
      disc(p, 66, 98, 30, '#f27f92');
      const c = grid(24, 30, (q) => crested(q, 2, 2));
      p.g.imageSmoothingEnabled = false;
      p.g.drawImage(c, 0, 0, 24, 30, 42, 68, 48, 60);
      for (const [y, n] of [
        [76, 24],
        [81, 18],
        [90, 26],
        [95, 20],
        [104, 22],
      ])
        p.r(8, y, n, 2, '#ffc2cc');
      p.r(0, 126, 104, 6, '#a92f47');
    });
  // one page for the favorites and one for each mood, side by side. Scrolling or swiping sideways turns them, and so do the tabs
  const pages = [-1, ...HOLDERS.keys()].map((k) => {
    const page = el('section', 'page'),
      tiers = el('div', 'tiers'),
      cards = el('div', 'cards');
    page.setAttribute('aria-label', k < 0 ? 'favorites' : HOLDERS[k].plate);
    tiers.setAttribute('role', 'group');
    tiers.setAttribute('aria-label', 'Show one color');
    page.append(tiers, cards);
    $('pages').append(page);
    return { k, page, tiers, cards };
  });
  // words to mark inside a note's text
  const marked = (p, text, words) => {
    if (!words.length) {
      p.textContent = text;
      return p;
    }
    const low = plainText(text);
    let at = 0;
    while (at < text.length) {
      let i = -1,
        len = 0;
      for (const q of words) {
        const f = low.indexOf(q, at);
        if (f >= 0 && (i < 0 || f < i || (f == i && q.length > len))) {
          i = f;
          len = q.length;
        }
      }
      if (i < 0) break;
      p.append(text.slice(at, i), el('mark', '', text.slice(i, i + len)));
      at = i + len;
    }
    p.append(text.slice(at));
    return p;
  };
  const plainText = (t) => t.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  const noteCard = (n, showMood, words = []) => {
    const yes = has(n),
      d = el('div', yes ? '' : 'lost'),
      hd = el('header'),
      no = el('span', '', pad(n)),
      text = el('p');
    if (yes) d.style.setProperty('--t', `var(--${n.tier})`);
    if (showMood) no.prepend(copy(symbol(n.m.icon)));
    hd.append(no, copy(capsule(yes ? n.tier : 'unknown')));
    d.append(hd);
    if (!yes) {
      text.textContent = 'not found yet';
      d.append(text);
      return d;
    }
    // the whole card opens the note; the heart sits on top of it
    const open = el('button', 'open');
    open.type = 'button';
    open.append(marked(text, n.text, words));
    open.onclick = () => showNote(n, 'from your love dictionary');
    d.append(open);
    if (got(n))
      d.append(
        heart(el('button', 'heart'), n, 3, () =>
          pages.forEach((g) => {
            if (finding() || g.k != tab) drawPage(g);
          }),
        ),
      );
    return d;
  };
  // tapping the tab of the category that is already open puts its found notes first, and tapping it again puts them back
  let foundFirst = null;
  function drawPage({ k, tiers, cards }) {
    const favs = k < 0,
      live = favs ? favorites() : HOLDERS[k].live,
      list = !favs && foundFirst == k ? [...live.filter(has), ...live.filter((n) => !has(n))] : live;
    tiers.replaceChildren(
      ...TIERS.map((t, i) => {
        const l = list.filter((n) => n.tier == t),
          b = el('button');
        b.type = 'button';
        b.style.cssText = `--t:var(--${t});--w:${l.length ? (count(l) / l.length) * 100 : 0}%`;
        b.setAttribute('aria-pressed', only == t);
        b.setAttribute('aria-label', `${COLOR_NAME[t]} notes, ${favs ? l.length + ' favorites' : count(l) + ' of ' + l.length + ' found'}`);
        b.append(copy(capsule(t)), el('span', '', favs ? `${l.length}` : `${count(l)} of ${l.length}`), el('i'));
        b.onclick = () => {
          only = only == t ? null : t;
          drawBook();
          tiers.children[i].focus();
        };
        return b;
      }),
    );
    cards.replaceChildren(...list.filter((n) => !only || n.tier == only).map((n) => noteCard(n, favs)));
    if (!cards.children.length)
      cards.append(el('p', 'none', favs && !only ? 'no favorites yet. tap the heart on a note to keep it here' : 'none here yet'));
  }
  function drawBook() {
    const all = everything();
    $('count').textContent = peek() ? `preview of ${all.length} notes` : `${count(all)} of ${all.length} found`;
    $('prog').style.setProperty('--w', (count(all) / all.length) * 100 + '%');
    pages.forEach(drawPage);
    markTab();
  }
  const markTab = () => {
    const row = $('tabs');
    [...row.children].forEach((b, i) => {
      b.setAttribute('aria-pressed', !finding() && i == tab + 1);
      if (i == tab + 1)
        row.scrollTo({ left: b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    });
    pages.forEach((g) => (g.page.inert = g.k != tab));
  };
  // turn to a page. While it glides there, the pages it passes don't count as chosen
  let gliding = null;
  const pageWide = () => $('pages').scrollWidth / pages.length;
  const turnTo = (k, jump) => {
    if (finding()) clearFind();
    const same = k == tab;
    tab = k;
    markTab();
    if (!same) pages[k + 1].page.scrollTop = 0;
    const left = (k + 1) * pageWide();
    if (Math.abs($('pages').scrollLeft - left) < 2) return;
    clearTimeout(gliding);
    gliding = jump || calm ? null : setTimeout(() => (gliding = null), 900);
    $('pages').scrollTo({ left, behavior: jump || calm ? 'instant' : 'smooth' });
  };
  $('pages').addEventListener('scroll', () => {
    const at = $('pages').scrollLeft / pageWide(),
      k = Math.round(at) - 1;
    if (gliding) {
      if (k == tab && Math.abs(at - k - 1) < 0.02) {
        clearTimeout(gliding);
        gliding = null;
      }
      return;
    }
    if (!finding() && k != tab && k >= -1 && k < HOLDERS.length) {
      tab = k;
      markTab();
    }
  });
  // a mouse wheel with shift held moves in notches too short to turn a page, so one notch turns one page
  let notch = 0;
  $('pages').addEventListener(
    'wheel',
    (e) => {
      if ((!e.shiftKey && !e.deltaMode) || (!e.shiftKey && !e.deltaX)) return;
      const d = Math.sign(e.deltaX || e.deltaY);
      if (!d) return;
      e.preventDefault();
      if (performance.now() - notch < 380) return;
      notch = performance.now();
      turnTo(Math.max(-1, Math.min(HOLDERS.length - 1, tab + d)));
    },
    { passive: false },
  );
  // search: every keyword has to be in the note, in any order. It looks through all moods, but only at notes she has found
  const finding = () => $('find').value.trim() != '';
  const search = () => {
    const words = plainText($('find').value).split(/\s+/).filter(Boolean),
      on = words.length > 0;
    $('pages').hidden = on;
    $('found').hidden = !on;
    $('findClear').hidden = !on;
    if (!on) {
      $('hits').textContent = '';
      markTab();
      $('pages').scrollTo({ left: (tab + 1) * pageWide(), behavior: 'instant' });
      return;
    }
    const hits = everything().filter((n) => has(n) && words.every((q) => plainText(n.text).includes(q)));
    $('hits').textContent = hits.length ? `${hits.length} note${hits.length > 1 ? 's' : ''} found` : 'no notes with that. try another word';
    $('results').replaceChildren(...hits.map((n) => noteCard(n, true, words)));
    $('found').scrollTop = 0;
    markTab();
  };
  const clearFind = () => {
    $('find').value = '';
    search();
  };
  $('findClear').append(grid(7, 7, (p) => p.map(0, 0, ['KK...KK', 'KKK.KKK', '.KKKKK.', '..KKK..', '.KKKKK.', 'KKK.KKK', 'KK...KK'], { K: INK })));
  $('find').oninput = search;
  $('findClear').onclick = () => {
    clearFind();
    $('find').focus();
  };
  $('find').onkeydown = (e) => {
    if (e.key == 'Escape' && finding()) {
      e.preventDefault();
      e.stopPropagation();
      clearFind();
    }
    if (e.key == 'Enter') $('find').blur();
  };
  $('book').addEventListener('cancel', (e) => {
    if (finding()) {
      e.preventDefault();
      clearFind();
    }
  });
  const heartTab = el('button');
  heartTab.type = 'button';
  heartTab.setAttribute('aria-label', 'favorites');
  {
    const c = heartArt(true);
    c.style.width = '33px';
    heartTab.append(c);
  }
  heartTab.onclick = () => turnTo(-1);
  document.fonts.load('12px "Minecraft Standard"').then(() => $('cover').prepend(coverArt()));
  $('tabs').replaceChildren(
    heartTab,
    ...HOLDERS.map((m, i) => {
      const b = el('button'),
        c = copy(symbol(m.icon));
      c.style.width = '33px';
      b.type = 'button';
      b.append(c, m.plate);
      b.onclick = () => {
        const again = tab == i && !finding(),
          { page } = pages[i + 1];
        turnTo(i);
        if (!again) return;
        foundFirst = foundFirst == i ? null : i;
        drawPage(pages[i + 1]);
        page.scrollTop = 0;
        $('order').textContent = foundFirst == i ? 'found notes first' : 'back in number order';
      };
      return b;
    }),
  );
  $('toBook').onclick = () => {
    only = foundFirst = null;
    $('order').textContent = '';
    $('find').value = '';
    search();
    $('book').showModal();
    // surprise me has no page, so open the one the last note came from
    tab = Math.max(0, HOLDERS.indexOf(HOLDERS.includes(mood) ? mood : prize?.m));
    drawBook();
    pages.forEach((g) => (g.page.scrollTop = 0));
    turnTo(tab, true);
  };
  addEventListener('resize', () => {
    if ($('book').open && !finding()) $('pages').scrollTo({ left: (tab + 1) * pageWide(), behavior: 'instant' });
  });
  $('bookShut').onclick = () => $('book').close();

  // ---------- Corner buttons ----------
  // no words on it: green and raised when off, pink and pushed in when on
  const plain = (on, held) =>
    grid(24, 24, (p) => {
      const [a, l, d] = on ? ['#d64f66', '#ee8a98', '#8c2740'] : ['#5fbf6e', '#a5e3ad', '#35843f'],
        y = held ? 12 : on ? 11 : 9;
      disc(p, 12, 12, 10, K);
      disc(p, 12, 12, 9, '#7c78a6');
      disc(p, 12, 11, 9, '#c9c2dc');
      disc(p, 12, 11, 7, K);
      const flat = on || held;
      if (!flat) disc(p, 12, 11, 6, d);
      disc(p, 12, y, flat ? 6 : 7, K);
      if (!flat) disc(p, 12, y + 1, 6, d);
      disc(p, 12, y, held ? 5 : 6, held ? d : a);
      if (held) disc(p, 12, y, 4, a);
      p.r(9, y - 5, 5, 1, l);
      p.r(7, y - 3, 1, 2, l);
    });
  const put = (b, c) => {
    c.style.width = c.width * S + 'px';
    b.replaceChildren(c);
  };
  put($('back'), arrowIcon());
  put($('toBook'), bookIcon());
  const xDraw = (b, held) => {
      put(b, plain(saved.x, held));
      b.setAttribute('aria-label', saved.x ? 'hide x' : 'show x');
    },
    xs = [...document.querySelectorAll('.xt')];
  for (const b of xs) {
    xDraw(b, false);
    b.onclick = () => {
      saved.x = !saved.x;
      save();
      xs.forEach((b) => xDraw(b, false));
      if ($('book').open) {
        drawBook();
        if (finding()) search();
      }
    };
  }

  // ---------- Loop ----------
  let last = 0,
    owed = 0;
  const paint = () => {
    if (!$('book').open) {
      drawScene();
      if (screen == 'moods') paintMinis();
    }
  };
  // the next frame is asked for first, so one bad drawing can never stop the page
  const tick = (ms) => {
    requestAnimationFrame(tick);
    if (ms - last >= 33) {
      const dt = Math.min(0.1, (ms - last) / 1000);
      last = ms;
      for (const k in playing) if ((playing[k] += dt) > ACT[k].ends) delete playing[k];
      if (big.state != 'open') {
        if (screen == 'roll') playRoll(dt);
        if (!calm) {
          now = (now + dt) % (LOOP * 60);
          if (screen == 'moods' && sky && rows) flyOn(dt);
        }
        for (owed += dt; owed >= TICK; owed -= TICK) if (screen == 'roll') advance(big);
        paint();
      }
    }
  };
  // ---------- Pressing ----------
  // every button sinks while it is held and springs back when let go. A quick tap still shows the whole push:
  // what the button does waits until it has come back up, about a sixth of a second
  const sunkArrow = () =>
    grid(19, 19, (p) => {
      p.box(0, 3, 19, 16, '#b3abc9');
      p.r(2, 16, 15, 1, '#dcd6ea');
      p.box(1, 3, 17, 14, '#fff4d6');
      p.r(2, 15, 15, 1, '#d9b98a');
      p.map(4, 5, ['....K......', '...KK......', '..KKKKKKKKK', '.KKKKKKKKKK', '..KKKKKKKKK', '...KK......', '....K......'], { K: INK });
    });
  const heldArt = (b, on) => {
      if (b.id == 'back') put(b, on ? sunkArrow() : arrowIcon());
      else if (b.matches('.xt')) xDraw(b, on);
    },
    SINK = 110,
    SPRING = 70;
  let held = null;
  const press = (b) => {
    b.classList.remove('spring');
    b.classList.add('down');
    b.since = performance.now();
    heldArt(b, true);
  };
  const letGo = (b) => {
    if (!b.classList.contains('down')) return;
    b.classList.remove('down');
    heldArt(b, false);
    b.classList.add('spring');
    setTimeout(() => b.classList.remove('spring'), 240);
  };
  addEventListener(
    'pointerdown',
    (e) => {
      const b = e.button == 0 && e.target.closest?.('button');
      if (b && !b.disabled && !b.matches('.prop')) {
        held = b;
        press(b);
      }
    },
    true,
  );
  for (const k of ['pointerup', 'pointercancel', 'blur'])
    addEventListener(
      k,
      () => {
        const b = held;
        held = null;
        if (b)
          setTimeout(
            () => {
              if (!b.waits && held != b) letGo(b);
            },
            Math.max(0, SINK - (performance.now() - b.since)),
          );
      },
      k != 'blur',
    );
  addEventListener(
    'click',
    (e) => {
      const b = e.isTrusted && e.target.closest?.('button');
      if (!b || b.matches('.prop')) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (b.waits) return;
      b.waits = true;
      if (!b.classList.contains('down')) press(b);
      setTimeout(
        () => {
          letGo(b);
          setTimeout(() => {
            b.waits = false;
            b.click();
          }, SPRING);
        },
        Math.max(0, SINK - (performance.now() - b.since)),
      );
    },
    true,
  );
  addEventListener('resize', () => {
    layout();
    drawScene();
  });
  document.fonts.ready.then(() => {
    layout();
    drawScene();
  });
  now = 3;
  show('home');
  try {
    history.replaceState({ screen: 'home' }, '');
  } catch {}
  drawScene();
  requestAnimationFrame(tick);
  sync();
}
