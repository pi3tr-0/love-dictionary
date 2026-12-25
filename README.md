# my love dictionary

A pixel art gacha game that gives out one love note per pull.

1. Copy `public/notes.example.js` to `public/notes.js` and write your own notes in it. Git ignores `notes.js`, so your notes stay on your computer.
2. Run `npm install` once.
3. Run `npm run try` to play it on your computer. Reload the page to see a change.
4. Run `npm run deploy` to put it online on Cloudflare. It prints a private link.

## What is where

```
public/            the site itself, everything in here goes online
  index.html
  notes.js         your notes (only on your computer)
  scripts/
    main.js        starts everything
    join-notes.js  puts the notes into their machines and finds mistakes
    art/           drawing: scenes, icons, the machine, the clock
    game/          playing: pulls, birds, buttons, the note card, the dictionary
  styles/          colors and layout
  images/          the pictures
  fonts/
src/index.js       the Cloudflare Worker: private links and saved notes
tools/deploy.js    npm run try and npm run deploy
wrangler.jsonc     Cloudflare settings
```
