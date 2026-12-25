// The card a note is written on. Opens over the machine after a pull, or over the dictionary when a card there is tapped.

import { capsule, halfCapsule } from '../art/sprites.js';
import { got } from './collection.js';
import { heart } from './hearts.js';
import { copy, el } from './helpers.js';
import { HOLDERS } from './moods.js';
import { burst } from './sparkle.js';
import { state } from './state.js';

export const pad = (n) => String(n.no).padStart(3, '0');
// after a pull, again rolls once more and done puts the machine back to rest. From the dictionary, hearted redraws it
export function showNote(n, foot, { again, done, hearted } = {}) {
  const pulled = !!again;
  const veil = el('dialog', pulled ? 'veil' : 'veil still'),
    note = el('div', 'note'),
    card = el('div', 'card'),
    head = el('h2', '', 'Composure'),
    no = el('span', 'no', pad(n)),
    inside = el('div', 'in'),
    row = el('div', 'row'),
    surprise = pulled && !HOLDERS.includes(state.mood);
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
    done?.();
  };
  const close = el('button', 'btn shut', 'close');
  close.onclick = shut;
  veil.addEventListener('cancel', (e) => {
    e.preventDefault();
    shut();
  });
  const buttons = [heart(el('button', 'btn heart'), n, 3, hearted), close];
  buttons[0].hidden = !got(n);
  if (pulled) {
    const more = el('button', 'btn', 'roll again');
    more.onclick = () => {
      shut();
      again();
    };
    buttons.unshift(more);
    const up = halfCapsule(n.tier), down = halfCapsule(n.tier, true);
    up.className = 'up';
    down.className = 'down';
    veil.append(up, down);
    // taken away by the clock: Safari can leave them faintly on the screen after their animation
    setTimeout(() => { up.remove(); down.remove(); }, 700);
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
