// Original pixel art, drawn in code so every machine can be recoloured from one drawing.
// Each function returns a small canvas. Show it with CSS image-rendering: pixelated.
const INK = '#1d0f1a';

function grid(w, h, draw) {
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

// Every reel icon is 11 pixels wide. Letters pick a colour from PAL, and . is empty.
const PAL = { K: INK, W: '#ffffff', R: '#ee3350', r: '#a81a38', P: '#ff9fbd', Y: '#ffcf33', O: '#ff9a2e', o: '#d46d10', G: '#5fc255', g: '#2f8a3c',
  B: '#4aa3f0', b: '#2467b8', L: '#cfd3ea', V: '#4c2c6b', v: '#24112f', A: '#b394d8', N: '#7a3f20', n: '#4a2412', M: '#b06a38', D: '#e0a35c', C: '#fff0cf', S: '#777088', E: '#f7c998', H: '#9ad64a', h: '#5c9a2a', F: '#e4f7a8', T: '#2fc3b4', t: '#178d84' };
const SYM = {
  heart: ['..KK...KK..', '.KRRK.KRRK.', 'KRWRRKRRRRK', 'KRWRRRRRRrK', 'KRRRRRRRRrK', '.KRRRRRRrK.', '..KRRRRrK..', '...KRRrK...', '....KrK....', '.....K.....'],
  grapes: ['.....KKKK..', '....KNKGGK.', '..KKKNKKK..', '.KVAVVAVVK.', 'KVVVvVVVvVK', 'KVAVvVAVvAK', 'KvVVVvVVVvK', '.KVAVvVAVK.', '..KVVvVVK..', '...KVAVK...', '....KKK....'],
  greengrapes: ['.....KKKK..', '....KNKGGK.', '..KKKNKKK..', '.KHFHHFHHK.', 'KHHHhHHHhHK', 'KHFHhHFHhFK', 'KhHHHhHHHhK', '.KHFHhHFHK.', '..KHHhHHK..', '...KHFHK...', '....KKK....'],
  strawberry: ['....KGK....', '..KKGGGKK..', '.KGGGGGGGK.', 'KRRGRGRGRRK', 'KRCRRRRCRRK', 'KRRRRCRRRrK', '.KRCRRRRrK.', '.KRRRCRRrK.', '..KRRRRrK..', '...KRRrK...', '....KKK....'],
  cherry: ['......KKK..', '.....KGGGK.', '....KGKKK..', '...KG.G....', '..KG..KG...', '.KKKK.KKKK.', 'KRWRRKRWRRK', 'KRRRRKRRRRK', 'KRRRrKRRRrK', '.KKKK.KKKK.'],
  orange: ['.....KGGK..', '...KKKKK...', '..KOOOOOK..', '.KOWOOOOOK.', 'KOWOOOOOOoK', 'KOOOOOOOOoK', 'KOOOOOOOOoK', 'KOOOOOOOooK', '.KOOOOOooK.', '..KKoooKK..', '....KKK....'],
  frog: ['..KK...KK..', '.KWWK.KWWK.', '.KWKKKKKWK.', 'KGGGGGGGGGK', 'KGGGGGGGGGK', 'KPGKGGGKGPK', 'KGGGKKKGGGK', '.KGGGGGGGK.', 'KgKCCCCCKgK', 'KggKCCCKggK', '.KK.KKK.KK.'],
  dragon: ['....KK.KK..', '...KYKKYKK.', '..KRRRRRRK.', '.KRRWKRRRYK', 'KRRRWKRRRKK', 'KRKRRRRRRYK', 'KRRRRRRRRKK', '.KKWKWKRRYK', 'YOKKKKRRRK.', 'OYYKRRRRrK.', '.O..KKKKKK.'],
  flower: ['....KKK....', '.KKKPPPKKK.', 'KPPKPPPKPPK', 'KPPPYYYPPPK', '.KKKYYYKKK.', 'KPPPYYYPPPK', 'KPPKPPPKPPK', '.KKKPPPKKK.', '..K.KGK.K..', '.KGKKGKKGK.', '..KKKGKKK..'],
  hands: ['...RR.RR...', '...RRRRR...', '....RRR....', '.....R.....', '.KKKKKKKKK.', 'KBWEKDDDWPK', 'KBWEEKKKWPK', 'KBWEKDDDWPK', 'KBWEEKKKWPK', 'KBWEKDDDWPK', '.KKKKKKKKK.'],
  cash: ['.KKKKKKKKK.', 'KGGGCCCCGGK', 'KGGCGCGGGGK', 'KGGGCCCGGGK', 'KGGGGCGCGGK', 'KGGCCCCGGGK', 'KKKKKKKKKKK', 'KCCCCCCCCCK', 'KKKKKKKKKKK', 'KgggggggggK', '.KKKKKKKKK.'],
  dog: ['..KKKKKKK..', '.KDDDDDDDK.', 'KMKDDDDDKMK', 'KMKDDDDDKMK', 'KMDKDDDKDMK', 'KMDDDDDDDMK', 'KKDWWKWWDKK', '.KWWKKKWWK.', '.KWWWKWWWK.', '..KWRRRWK..', '...KKKKK...'],
  owl: ['KK.......KK', 'KNK.KKK.KNK', 'KNNKNNNKNNK', 'KNWWWNWWWNK', 'KNWKWNWKWNK', 'KNWWWYWWWNK', 'KnNNYOYNNnK', 'KnCCCCCCCnK', 'KnCMCMCMCnK', '.KCCCCCCCK.', '..KOOKOOK..'],
  star: ['.....K.....', '....KYK....', '....KYK....', 'KKKKYYYKKKK', 'KYCCYYYYYOK', '.KYYYYYYOK.', '..KYYYYOK..', '..KYYOYYK..', '.KYYOKOYYK.', '.KKKK.KKKK.'],
  lilypad: ['.....K.....', '..K.KPK.K..', '.KPKPWPKPK.', '.KPPPYPPPK.', '..KPPPPPK..', '.KKKKKKKKK.', 'KGGGGKGGGGK', 'KGGGGGKGGgK', 'KgGGGGGGggK', '.KKgggggKK.', '...KKKKK...'],
  fly: ['..K.....K..', '.KKK...KKK.', 'KLWWK.KWWLK', 'KLWWWKWWWLK', '.KLWKSKWLK.', '..KKSSSKK..', '..KRSSSRK..', '..KRRSRRK..', '...KSSSK...', '..K.KKK.K..'],
  drop: ['.....K.....', '....KBK....', '....KBK....', '...KBBBK...', '..KBBBBBK..', '..KBWBBBK..', '.KBWBBBBbK.', '.KBWBBBBbK.', '.KBBBBBbbK.', '..KBBbbbK..', '...KKKKK...'],
  sun: ['.....O.....', '.O..KKK..O.', '..KKYYYKK..', '..KYYYYYK..', '.KYYKYKYYK.', 'OKYYKYKYYKO', '.KYPYYYPYK.', '..KYKKKYK..', '..KKYYYKK..', '.O..KKK..O.', '.....O.....'],
  cloud: ['....KKKK...', '..KKWWWWK..', '.KWWWWWWWK.', 'KWWWWWWWWWK', 'KWWWWWWWWLK', 'KLWWWWWLLLK', '.KKKKKKKKK.'],
  rainbow: ['...KKKKK...', '.KKRRRRRKK.', 'KRROOOOORRK', 'KROYYYYYORK', 'KROYGGGYORK', 'KROYGKGYORK', 'KWWWK.KWWWK', 'KWWLK.KWWLK', '.KKK...KKK.'],
  moon: ['....KKKK...', '..KKYYK....', '.KYYYK.....', '.KYYK...K..', 'KYYYK..KWK.', 'KYYYK...K..', 'KYYYYK....K', '.KYYYYKKKYK', '.KYYYYYYYK.', '..KKYYYKK..', '....KKK....'],
  chocolate: ['.KKKKKKKKK.', '.KMNNKMNNK.', '.KNNnKNNnK.', '.KKKKKKKKK.', '.KMNNKMNNK.', '.KNNnKNNnK.', 'KLKLKLKLKLK', 'KRLRLRLRLRK', 'KRRRYYYRRrK', 'KRRRRRRRrrK', '.KKKKKKKKK.'],
  cookie: ['...KKKKK...', '.KKDDDDDKK.', '.KDDnDDDDK.', 'KDDDDDDnDDK', 'KDnDDDDDDDK', 'KDDDDnDDDMK', 'KDDDDDDDMMK', 'KDDnDDDnMMK', '.KDDDDDMMK.', '.KKMMMMMKK.', '...KKKKK...'],
  candy: ['K.........K', 'KPK.KKK.KPK', 'KPPKRPPKPPK', '.KPRPPRPPK.', 'KPPKPPRKPPK', 'KPK.KKK.KPK', 'K.........K'],
  milk: ['...KKKKK...', '...KRRRK...', '...KKKKK...', '...KWWWK...', '..KWWWWWK..', '.KWWWWWWLK.', '.KBBBBBBbK.', '.KBBWWWBbK.', '.KBBBBBBbK.', '.KWWWWWWLK.', '.KKKKKKKKK.'],
  gift: ['..KK...KK..', '.KRRK.KRRK.', '.KRKRKRKRK.', 'KKKKRRRKKKK', 'KTTTRRRTTTK', 'KKKKRRRKKKK', '.KTTRRRTtK.', '.KTTRRRTtK.', '.KTTRRRTtK.', '.KKKKKKKKK.'],
  balloon: ['...KKKKK...', '..KRRRRRK..', '.KRWRRRRRK.', '.KRWRRRRrK.', '.KRRRRRRrK.', '.KRRRRRrrK.', '..KRRrrrK..', '...KKrKK...', '....KKK....', '.....S.....', '....S......'],
  cake: ['.....Y.....', '.....O.....', '....KBK....', '..KKKBKKK..', '.KPPPPPPPK.', '.KPWPWPWPK.', '.KCCCCCCCK.', 'KRRRRRRRRRK', 'KCCCCCCCCDK', 'KCCCCCCCDDK', '.KKKKKKKKK.'],
  letter: ['KKKKKKKKKKK', 'KKWWWWWWWKK', 'KWKWWWWWKWK', 'KWWKWWWKWWK', 'KWWWKRKWWWK', 'KWWWRRRWWWK', 'KWWWWRWWWLK', 'KLLLLLLLLLK', 'KKKKKKKKKKK'],
};
const symbolCache = {};
const symbol = name => symbolCache[name] ||= grid(11, 11, p => p.map(0, (11 - SYM[name].length) >> 1, SYM[name], PAL));

const capsuleRows = ['...KKKKK...', '..KCCCCCK..', '.KCWCCCCDK.', 'KCWCCCCCCDK', 'KCCCCCCCCDK', 'KKKKKKKKKKK', 'KWWWWWWWWGK', 'KWWWWWWWWGK', '.KWWWWWWGK.', '..KWWWGGK..', '...KKKKK...'];
const TIER = { common: ['#3f93f7', '#2462b8'], rare: ['#ee3a50', '#a81a30'], mythical: ['#ffc72e', '#d08a0c'], unknown: ['#c9bcc6', '#a5949f'] };
const capsuleCache = {};
const capsule = t => capsuleCache[t] ||= grid(11, 11, p => p.map(0, 0, capsuleRows, { K: INK, C: TIER[t][0], D: TIER[t][1], W: '#fff', G: '#d8ccd6' }));
const halfCapsule = (t, bottom) => grid(11, 6, p => p.g.drawImage(capsule(t), 0, bottom ? -5 : 0));

// ---- The machine ----
// Drawn onto any canvas with its top left corner at x, y. It is 74 wide.
//   dome    height of the glass dome, 0 for the small machine
//   base    how much of the tray section shows, 0 to 24
//   reels   three { strip: [names], pos: pixels scrolled }
//   lever   0 up to 1 pulled
//   lit     which lights are on: a tick count, or "win"
//   balls   capsules in the dome, drop: { tier, y } in the tray, or { art, y } once it is open
const BODY_H = 47, PITCH = 15;
const machineTop = dome => dome ? dome + 4 : 14;
function drawMachine(g, x0, y0, c, s) {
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

function book(cover = '#c23a5c', coverD = '#8a1f3e') {
  return grid(38, 28, ({ r, map }) => {
    r(0, 6, 38, 20, INK); r(1, 7, 36, 18, cover); r(1, 23, 36, 2, coverD); r(15, 24, 8, 4, INK); r(16, 25, 6, 2, cover);
    for (const [x, s] of [[3, 1], [19, -1]]) {
      r(x, 3, 16, 20, INK); r(x + 1, 2, 14, 1, INK); r(x + 1, 4, 14, 17, '#fff4d6'); r(x + 1, 3, 14, 1, '#fff4d6');
      r(x + 1, 21, 14, 1, '#d9b98a'); r(s > 0 ? x + 13 : x + 1, 3, 2, 18, '#e9cfa2');
    }
    map(6, 6, ['RR.RR', 'RRRRR', '.RRR.', '..R..'], { R: '#f0385f' });
    r(5, 13, 9, 1, '#c9a676'); r(5, 16, 9, 1, '#c9a676'); r(5, 19, 6, 1, '#c9a676');
    [6, 9, 12, 15].forEach((y, i) => r(23, y, i % 2 ? 8 : 10, 1, '#c9a676'));
    r(28, 2, 4, 2, INK); r(29, 1, 2, 24, '#3f93f7'); r(29, 24, 1, 2, '#3f93f7');
  });
}

const bookIcon = () => grid(26, 19, ({ r, map }) => {
  r(0, 4, 26, 13, INK); r(1, 5, 24, 11, '#c23a5c'); r(1, 14, 24, 2, '#8a1f3e'); r(10, 16, 6, 3, INK); r(11, 16, 4, 2, '#c23a5c');
  for (const x of [2, 13]) { r(x, 2, 11, 13, INK); r(x + 1, 1, 9, 1, INK); r(x + 1, 2, 9, 11, '#fff4d6'); r(x + 1, 13, 9, 1, '#d9b98a'); }
  r(11, 2, 1, 11, '#e9cfa2'); r(14, 2, 1, 11, '#e9cfa2');
  map(4, 4, ['RR.RR', 'RRRRR', '.RRR.', '..R..'], { R: '#ee3350' }); r(4, 10, 6, 1, '#c9a676');
  [4, 6, 8, 10].forEach((y, i) => r(16, y, i % 2 ? 5 : 6, 1, '#c9a676'));
});
const arrowIcon = () => grid(19, 19, ({ r, box, map }) => {
  box(0, 3, 19, 16, '#b3abc9'); r(2, 16, 15, 1, '#dcd6ea'); box(1, 0, 17, 16, '#fff4d6'); r(2, 12, 15, 3, '#d9b98a');
  map(4, 2, ['....K......', '...KK......', '..KKKKKKKKK', '.KKKKKKKKKK', '..KKKKKKKKK', '...KK......', '....K......'], { K: INK });
});

const FONT = { S: ['.##', '#..', '.#.', '..#', '##.'], H: ['#.#', '#.#', '###', '#.#', '#.#'], O: ['###', '#.#', '#.#', '#.#', '###'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], I: ['#', '#', '#', '#', '#'], D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], F: ['###', '#..', '##.', '#..', '#..'], ' ': ['..', '..', '..', '..', '..'] };
function button(text, on) {
  const [a, l, d] = on ? ['#5fbf6e', '#a5e3ad', '#35843f'] : ['#d64f66', '#f29aa8', '#8c2740'];
  const tw = [...text].reduce((s, c) => s + FONT[c][0].length + 1, -1), w = Math.max(tw + 12, 27);
  return grid(w, 19, ({ r, box, map }) => {
    box(0, 5, w, 14, '#b3abc9'); r(2, 16, w - 4, 1, '#dcd6ea'); r(2, 17, w - 4, 1, '#7c78a6');
    box(2, 0, w - 4, 15, a); r(4, 1, w - 8, 1, l); r(3, 11, w - 6, 3, d); r(4, 10, w - 8, 1, l);
    let x = Math.round((w - tw) / 2);
    for (const c of text) { const m = FONT[c].map(s => s); map(x, 4, m, { '#': d }); map(x, 3, m, { '#': '#fff' }); x += m[0].length + 1; }
  });
}
