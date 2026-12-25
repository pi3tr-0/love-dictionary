// What a pull gives: which note comes out, and which icons the reels stop on.

import { WHEN_TIER_IS_DONE } from '../../notes.js';
import { got } from './collection.js';
import { pick, shuffle, TIERS } from './helpers.js';

// last is the note from the pull before, so a mood that is all found doesn't give it twice in a row
export function draw(m, last) {
  const open = (t) => m.live.some((n) => n.tier === t && !got(n));
  let tiers = TIERS.filter((t) => m.live.some((n) => n.tier === t));
  if (WHEN_TIER_IS_DONE === 'new' && tiers.some(open)) tiers = tiers.filter(open);
  // each tier is as likely as its share of the mood's notes
  const size = (t) => m.live.filter((n) => n.tier === t).length;
  let x = Math.random() * tiers.reduce((s, t) => s + size(t), 0);
  const tier = tiers.find((t) => (x -= size(t)) < 0) || tiers[0];
  const list = m.live.filter((n) => n.tier === tier), fresh = list.filter((n) => !got(n));
  return pick(fresh.length ? fresh : list.filter((n) => n !== last || list.length === 1));
}

// Every drawing that counts as the mood's icon.
export const icons = (m) => [m.icon, ...(m.alsoIcon || [])];

// The three icons for a tier. Two of the mood's icons with a gap between them would look
// like an almost-win, so a common never shows that, and never shows two matching fillers.
export function faces(m, tier) {
  const I = () => pick(icons(m)), f = shuffle(m.fillers);
  if (tier === 'mythical') return [I(), I(), I()];
  if (tier === 'rare') return Math.random() < 0.5 ? [I(), I(), f[0]] : [f[0], I(), I()];
  return shuffle(f.length < 3 || Math.random() < 0.6 ? [I(), f[0], f[1]] : f.slice(0, 3));
}

export const strip = (m) => [...icons(m), ...m.fillers];
