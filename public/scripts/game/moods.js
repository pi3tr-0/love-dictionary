// The notes and machines from notes.js, ready to play with.

import { MACHINES, NOTES, X } from '../../notes.js';
import { saved } from './collection.js';
import { complain } from './mistakes.js';
import { joinNotes } from '../join-notes.js';

const mistakes = joinNotes(NOTES, MACHINES);
if (mistakes.length) complain(mistakes);
// Turn the rows in notes.js into objects, leaving out the sameAs ones. X notes are numbered
// last, so the almanac has no gaps while they are hidden. A machine with no notes of its own
// (surprise me) draws from all the others.
export const HOLDERS = MACHINES.filter((m) => m.rows.length);
export const everything = () => HOLDERS.flatMap((m) => m.live);
for (const m of MACHINES) {
  if (!HOLDERS.includes(m)) { Object.defineProperty(m, 'live', { get: everything }); continue; }
  const rows = [...m.rows.filter((n) => !n[3]), ...m.rows.filter((n) => n[3] === X)];
  const all = rows.map(([id, tier, text, x], i) => ({ id, tier, text, x: !!x, no: i + 1, m }));
  Object.defineProperty(m, 'live', { get: () => all.filter((n) => !n.x || saved.x) });
}
// Adding #peek to the address shows the full almanac without unlocking anything for real.
export const peek = () => location.hash === '#peek';
