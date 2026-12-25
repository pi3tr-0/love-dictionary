// Loads the pictures in the images folder.

import { grid } from './shapes.js';

// Each name is a file in images/, and the number is how many poses it holds, side by side and equally wide.
// To add one, save the file there and add its name here. ART.dog[1] is then the dog's second pose.
const POSES = {
  // home screen
  couple: 1, 'her-face': 2, 'his-face': 4, taxi: 1, 'plant-pot': 1, basketball: 1, coke: 1, 'diet-coke': 1, magazines: 1,
  'magazine-page': 1, 'ticket-orange': 15, 'ticket-white': 12, cards: 1, notepad: 2, pen: 1, dog: 3, 'dog-tail': 9,
  // sunset road
  motorcycle: 4, bird: 8,
  // pull screen
  puppy: 6, 'small-taxi': 2, 'small-biker': 4, 'small-magazines': 1, 'small-cover': 1, 'small-page': 1, gull: 3, train: 1,
  'open-capsule': 3,
};
export const ART = {};
const loadPicture = (name, tries = 3) =>
  new Promise((done) => {
    const im = new Image();
    im.onload = () => done(im);
    // a picture that won't load is tried again, then left out, so the rest of the site still works
    im.onerror = () => (tries > 1 ? setTimeout(() => done(loadPicture(name, tries - 1)), 400) : done(null));
    im.src = `images/${name}.png`;
  });
const poses = (im, n) =>
  Array.from({ length: n }, (_, i) => (im ? grid(im.width / n, im.height, (p) => p.img(im, (-i * im.width) / n, 0)) : grid(1, 1, () => {})));
for (const name in POSES) ART[name] = poses(null, POSES[name]);
// the first screen waits for this, but never longer than eight seconds
export const artReady = Promise.race([
  Promise.all(Object.entries(POSES).map(async ([name, n]) => { ART[name] = poses(await loadPicture(name), n); })),
  new Promise((done) => setTimeout(done, 8000)),
]);
