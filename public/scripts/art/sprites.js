// Small pixel art drawn in code, so it can be recolored: the reel icons, capsules and corner buttons.
// Each function returns a small canvas. Show it with CSS image-rendering: pixelated.

import { grid, K } from './shapes.js';

// Every reel icon is 11 pixels wide. Letters pick a colour from PAL, and . is empty.
export const PAL = { K, W: '#ffffff', R: '#ee3350', r: '#a81a38', P: '#ff9fbd', Y: '#ffcf33', O: '#ff9a2e', o: '#d46d10', G: '#5fc255', g: '#2f8a3c',
  B: '#4aa3f0', b: '#2467b8', L: '#cfd3ea', V: '#4c2c6b', v: '#24112f', A: '#b394d8', N: '#7a3f20', n: '#4a2412', M: '#b06a38', D: '#e0a35c', C: '#fff0cf', S: '#777088', E: '#f7c998', H: '#9ad64a', h: '#5c9a2a', F: '#e4f7a8', T: '#2fc3b4', t: '#178d84' };
export const SYM = {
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
export const symbol = name => symbolCache[name] ||= grid(11, 11, p => p.map(0, (11 - SYM[name].length) >> 1, SYM[name], PAL));

const capsuleRows = ['...KKKKK...', '..KCCCCCK..', '.KCWCCCCDK.', 'KCWCCCCCCDK', 'KCCCCCCCCDK', 'KKKKKKKKKKK', 'KWWWWWWWWGK', 'KWWWWWWWWGK', '.KWWWWWWGK.', '..KWWWGGK..', '...KKKKK...'];
const TIER = { common: ['#3f93f7', '#2462b8'], rare: ['#ee3a50', '#a81a30'], mythical: ['#ffc72e', '#d08a0c'], unknown: ['#c9bcc6', '#a5949f'] };
const capsuleCache = {};
export const capsule = t => capsuleCache[t] ||= grid(11, 11, p => p.map(0, 0, capsuleRows, { K, C: TIER[t][0], D: TIER[t][1], W: '#fff', G: '#d8ccd6' }));
export const halfCapsule = (t, bottom) => grid(11, 6, p => p.g.drawImage(capsule(t), 0, bottom ? -5 : 0));
export const TINY_HEART = ['RR.RR', 'RRRRR', '.RRR.', '..R..'];
export const bookIcon = () => grid(26, 19, ({ r, map }) => {
  r(0, 4, 26, 13, K); r(1, 5, 24, 11, '#c23a5c'); r(1, 14, 24, 2, '#8a1f3e'); r(10, 16, 6, 3, K); r(11, 16, 4, 2, '#c23a5c');
  for (const x of [2, 13]) { r(x, 2, 11, 13, K); r(x + 1, 1, 9, 1, K); r(x + 1, 2, 9, 11, '#fff4d6'); r(x + 1, 13, 9, 1, '#d9b98a'); }
  r(11, 2, 1, 11, '#e9cfa2'); r(14, 2, 1, 11, '#e9cfa2');
  map(4, 4, TINY_HEART, { R: '#ee3350' }); r(4, 10, 6, 1, '#c9a676');
  [4, 6, 8, 10].forEach((y, i) => r(16, y, i % 2 ? 5 : 6, 1, '#c9a676'));
});
// held is the arrow's key pushed in
export const arrowIcon = (held) => grid(19, 19, ({ r, box, map }) => {
  box(0, 3, 19, 16, '#b3abc9'); r(2, 16, 15, 1, '#dcd6ea');
  if (held) { box(1, 3, 17, 14, '#fff4d6'); r(2, 15, 15, 1, '#d9b98a'); } else { box(1, 0, 17, 16, '#fff4d6'); r(2, 12, 15, 3, '#d9b98a'); }
  map(4, held ? 5 : 2, ['....K......', '...KK......', '..KKKKKKKKK', '.KKKKKKKKKK', '..KKKKKKKKK', '...KK......', '....K......'], { K });
});
// the point under a speech bubble
export const tail = () => {
  const c = grid(9, 5, (p) => p.map(0, 0, ['KWWWWWK..', '.KWWWWK..', '..KWWWK..', '...KWWK..', '....KKK..'], { K, W: '#fffdf5' }));
  c.className = 'tail';
  return c;
};
