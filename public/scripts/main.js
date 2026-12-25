// The site starts here. notes.js is loaded first, so a mistake in it shows in a red box instead of an empty page.

import { complain } from './game/mistakes.js';

import('../notes.js').then(
  () => import('./game/loop.js'),
  (error) => {
    console.error(error);
    complain(["The file can't be read. Look for a missing quote, comma or bracket in the last thing you changed."]);
  },
);
