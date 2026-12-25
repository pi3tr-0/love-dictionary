// What she has already found and hearted, and keeping it in step with the server.

import { START_WITH_X } from '../../notes.js';
import { $ } from './helpers.js';

// On the real site (address ends in /<long key>/) the server keeps the list, so every
// device shows the same almanac. Anywhere else it stays in this browser.
// "unsent" holds notes found while offline until the server has them.
export const ONLINE = /^\/[\w-]{30,}\/$/.test(location.pathname);
const KEY = 'love-gacha-2' + (ONLINE ? location.pathname : '');
// "favs" are the notes she hearted. unsentFavs holds hearts added (true) or removed (false).
export let saved = { got: [], unsent: [], favs: [], unsentFavs: {}, x: START_WITH_X };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && Array.isArray(s.got)) saved = { ...saved, ...s };
} catch {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };
export const got = (n) => saved.got.includes(n.id);
export const faved = (n) => saved.favs.includes(n.id);
export function setFav(n, on) {
  saved.favs = saved.favs.filter((id) => id !== n.id);
  if (on) saved.favs.push(n.id);
  if (ONLINE) saved.unsentFavs[n.id] = on;
  save();
  sync();
}

// what to do with a new list from the server; the game sets it
let afterSync = () => {};
export const onSync = (then) => { afterSync = then; };
let syncing = false, resync = false;
export async function sync() {
  if (!ONLINE) return;
  if (syncing) { resync = true; return; }
  syncing = true;
  try {
    do {
      resync = false;
      const sending = [...saved.unsent], hearts = { ...saved.unsentFavs };
      const news = sending.length || Object.keys(hearts).length;
      const res = await fetch('found', news ? { method: 'POST', body: JSON.stringify({ found: sending, favs: hearts }) } : {});
      if (!res.ok) throw new Error(res.status);
      const { who, found: list, favs } = await res.json();
      saved.unsent = saved.unsent.filter((id) => !sending.includes(id));
      saved.got = [...new Set([...list, ...saved.unsent])];
      for (const id in hearts) if (saved.unsentFavs[id] === hearts[id]) delete saved.unsentFavs[id];
      const changed = saved.unsentFavs, on = Object.keys(changed).filter((id) => changed[id]).map(Number);
      saved.favs = [...new Set([...favs.filter((id) => !(id in changed)), ...on])];
      save();
      afterSync(who);
    } while (resync);
  } catch { /* offline: the notes stay in unsent and go out next time */ }
  syncing = false;
}
addEventListener('online', sync);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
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
