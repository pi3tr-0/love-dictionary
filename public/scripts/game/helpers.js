// Small helpers used all over the game.

export const $ = (id) => document.getElementById(id),
  el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TIERS = ['common', 'rare', 'mythical'];
const rand = (n) => Math.floor(Math.random() * n);
export const pick = (list) => list[rand(list.length)];
export const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const copy = (c) => {
  const k = el('canvas');
  k.width = c.width;
  k.height = c.height;
  k.getContext('2d').drawImage(c, 0, 0);
  return k;
};
