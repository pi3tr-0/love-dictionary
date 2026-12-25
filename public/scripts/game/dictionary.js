// Her love dictionary: the tabs, the pages of found notes and the search.

import { artReady } from '../art/pictures.js';
import { crested, TEN } from '../art/props.js';
import { disc, grid, INK } from '../art/shapes.js';
import { capsule, symbol } from '../art/sprites.js';
import { faved, got, saved } from './collection.js';
import { COLOR_NAME, heart, heartArt } from './hearts.js';
import { $, calm, copy, el, TIERS } from './helpers.js';
import { prize } from './machine.js';
import { everything, HOLDERS, peek } from './moods.js';
import { pad, showNote } from './note-card.js';
import { state } from './state.js';

const has = (n) => got(n) || peek(), count = (l) => l.filter(has).length;
// favorites come newest first
const favorites = () =>
  everything().filter((n) => faved(n) && has(n)).sort((a, b) => saved.favs.indexOf(b.id) - saved.favs.indexOf(a.id));
let tab = 0, only = null;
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
      TEN.flatMap((r) =>
        Array(4).fill([...r].map((c) => c.repeat(4)).join('')),
      ),
      { '#': '#ffe28a' },
    );
    disc(p, 66, 98, 30, '#f27f92');
    const c = grid(24, 30, (q) => crested(q, 2, 2));
    p.g.imageSmoothingEnabled = false;
    p.g.drawImage(c, 0, 0, 24, 30, 42, 68, 48, 60);
    for (const [y, n] of [[76, 24], [81, 18], [90, 26], [95, 20], [104, 22]]) p.r(8, y, n, 2, '#ffc2cc');
    p.r(0, 126, 104, 6, '#a92f47');
  });
// one page for the favorites and one for each mood, side by side. Scrolling or swiping sideways turns them, and so do the tabs
const pages = [-1, ...HOLDERS.keys()].map((k) => {
  const page = el('section', 'page'), tiers = el('div', 'tiers'), cards = el('div', 'cards');
  page.setAttribute('aria-label', k < 0 ? 'favorites' : HOLDERS[k].plate);
  tiers.setAttribute('role', 'group');
  tiers.setAttribute('aria-label', 'Show one color');
  page.append(tiers, cards);
  $('pages').append(page);
  return { k, page, tiers, cards };
});
// words to mark inside a note's text
const marked = (p, text, words) => {
  if (!words.length) { p.textContent = text; return p; }
  const low = plainText(text);
  let at = 0;
  while (at < text.length) {
    let i = -1, len = 0;
    for (const q of words) {
      const f = low.indexOf(q, at);
      if (f >= 0 && (i < 0 || f < i || (f == i && q.length > len))) { i = f; len = q.length; }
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
  const yes = has(n), d = el('div', yes ? '' : 'lost'), hd = el('header'), no = el('span', '', pad(n)), text = el('p');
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
  open.onclick = () => showNote(n, 'from your love dictionary', { hearted: drawBook });
  d.append(open);
  if (got(n)) d.append(heart(el('button', 'heart'), n, 3, () => pages.forEach((g) => { if (finding() || g.k != tab) drawPage(g); })));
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
      const l = list.filter((n) => n.tier == t), b = el('button');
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
export function drawBook() {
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
  const at = $('pages').scrollLeft / pageWide(), k = Math.round(at) - 1;
  if (gliding) {
    if (k == tab && Math.abs(at - k - 1) < 0.02) { clearTimeout(gliding); gliding = null; }
    return;
  }
  if (!finding() && k != tab && k >= -1 && k < HOLDERS.length) { tab = k; markTab(); }
});
// a mouse wheel with shift held moves in notches too short to turn a page, so one notch turns one page
let notch = 0;
$('pages').addEventListener('wheel', (e) => {
  if ((!e.shiftKey && !e.deltaMode) || (!e.shiftKey && !e.deltaX)) return;
  const d = Math.sign(e.deltaX || e.deltaY);
  if (!d) return;
  e.preventDefault();
  if (performance.now() - notch < 380) return;
  notch = performance.now();
  turnTo(Math.max(-1, Math.min(HOLDERS.length - 1, tab + d)));
}, { passive: false });
// search: every keyword has to be in the note, in any order. It looks through all moods, but only at notes she has found
export const finding = () => $('find').value.trim() != '';
export const search = () => {
  const words = plainText($('find').value).split(/\s+/).filter(Boolean), on = words.length > 0;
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
  if (finding()) { e.preventDefault(); clearFind(); }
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
Promise.all([artReady, document.fonts.load('12px "Minecraft Standard"')]).then(() => $('cover').prepend(coverArt()));
$('tabs').replaceChildren(heartTab, ...HOLDERS.map((m, i) => {
  const b = el('button'), c = copy(symbol(m.icon));
  c.style.width = '33px';
  b.type = 'button';
  b.append(c, m.plate);
  b.onclick = () => {
    const again = tab == i && !finding(), { page } = pages[i + 1];
    turnTo(i);
    if (!again) return;
    foundFirst = foundFirst == i ? null : i;
    drawPage(pages[i + 1]);
    page.scrollTop = 0;
    $('order').textContent = foundFirst == i ? 'found notes first' : 'back in number order';
  };
  return b;
}));
$('toBook').onclick = () => {
  only = foundFirst = null;
  $('order').textContent = '';
  $('find').value = '';
  search();
  $('book').showModal();
  // surprise me has no page, so open the one the last note came from
  tab = Math.max(0, HOLDERS.indexOf(HOLDERS.includes(state.mood) ? state.mood : prize?.m));
  drawBook();
  pages.forEach((g) => (g.page.scrollTop = 0));
  turnTo(tab, true);
};
addEventListener('resize', () => {
  if ($('book').open && !finding()) $('pages').scrollTo({ left: (tab + 1) * pageWide(), behavior: 'instant' });
});
$('bookShut').onclick = () => $('book').close();
