# How the love dictionary runs

Dec 26, 2026 · @Olive Delights

The site is two programs. A small one on Cloudflare checks the link, hands out files and remembers which notes were found. A much bigger one runs inside her browser and does everything she sees: drawing, tapping, picking notes.

## From her link to the first screen

Every request, even for one picture, goes through a Worker: a small program Cloudflare runs whenever someone asks for something at your address. There is no login. The secret key in the link does that job.

![Diagram: The key is checked before anything loads (from the link to the home screen)](images/chart-1e3a751015141c07.png)

+ On Cloudflare
  + Is the key right?
  + 404 · not found
  + Files · index.html, scripts, styles, pictures and notes.js
  + Database · numbers of found and hearted notes
+ In her browser
  + main.js starts · it reads notes.js first
  + loop.js brings in the rest · each module runs once as it loads
  + Pictures load · the game waits, 8 seconds at most
  + Home screen shows (highlighted) · and the drawing loop starts
  + sync gets her found notes · and sends any that were waiting
+ She opens her link · it ends in a long secret key
+ She opens her link → Is the key right?
+ Is the key right? → 404: no
+ Is the key right? → Files: yes
+ Files → main.js starts
+ main.js starts → loop.js brings in the rest
+ loop.js brings in the rest → Pictures load
+ Pictures load → Home screen shows
+ Home screen shows → sync gets her found notes
+ sync gets her found notes ↔ Database: numbers go · both ways

The browser asks for each file separately, and the Worker checks the key each time. After that the game runs in the browser, and only found notes and hearts go back to the server.

## The loop that keeps it moving

Once the first screen is up, `loop.js` redraws the scene up to 30 times a second, like the main loop of a game written in C. The browser calls its `tick` function before each screen refresh, and `tick` does four things:

1. Works out how much time passed since the last frame.
2. Moves the shared clock in `clock.js` forward. Blinks, clouds, the train and the birds all read their position from that clock.
3. If the machine is showing, runs `advance` in `machine.js`, which moves the reels, lever and capsules by one small step, 24 steps a second.
4. Calls `draw-scene.js`, which paints the whole scene again from back to front.

The scene is one `<canvas>`, a blank picture that code paints on, so nothing in it can be tapped. `layout.js` puts invisible buttons over the machine, plant, dog and the rest. The words, cards and dictionary are ordinary HTML on top.

The loop stops redrawing while a pulled note or the dictionary is open, because the scene is covered.

## What one pull does

The reels are a show. The code picks the note first, then chooses icons that match its rarity and makes the reels stop there.

![Diagram: The note is picked before the reels spin (one pull, from tap to note)](images/chart-9a6e235ebde46afb.png)

+ She taps the machine · pulling.js ignores taps while it is rolling
+ Pick a rarity · odds.js: chance = its share of the mood's notes
+ Any still unfound?
+ New note · a random unfound one
+ Replay · a random one she has
+ Pick three icons to match (highlighted) · mythical: the mood's icon three times · rare: twice in a row · common: anything else
+ Reels spin and stop on those icons · machine.js moves them a small step at a time
+ Capsule drops, note is saved · it counts as found now, so closing the page · before reading it can't lose it
+ She taps again to open it · note-card.js shows the note on a card
+ She taps the machine → Pick a rarity
+ Pick a rarity → Any still unfound?
+ Any still unfound? → New note: yes
+ Any still unfound? → Replay: no
+ Pick three icons to match → Reels spin and stop on those icons
+ Reels spin and stop on those icons → Capsule drops, note is saved
+ Capsule drops, note is saved → She taps again to open it
+ She taps again to open it → She taps the machine: roll again
+ Pick three icons to match ← New note; Replay

If a mood had 60 notes and 3 were mythical, each pull would have a 3 in 60 chance of gold. Surprise me counts the notes of all four moods together. Hidden x notes are left out of the count.

## How found notes are saved

A found note is saved twice: in her browser straight away, then in the online database. Only note numbers and hearts are saved, never the words of a note.

1. When the capsule drops, `collection.js` adds the note’s number to a found list and an unsent list in the browser’s own storage (`localStorage`).
2. `sync` sends the unsent numbers to the Worker, at the address `found`.
3. The Worker writes one database row per number and sends back the complete list.
4. The browser takes that list, keeps anything still unsent, and redraws the dictionary if it is open.

With no internet, step 2 fails quietly and the numbers wait in the unsent list. `sync` runs again when the connection returns, when she comes back to the tab, and each time the site opens. That is also how a second phone catches up.

Her link and your testing link each have their own database, so your test pulls never show up in hers. Only the testing one can be emptied from the site.

## What each module does

A module is one `.js` file that shares some names with `export` and borrows others with `import`, like a Python module. The rule between the two big folders is one-way: `game/` uses `art/`, and `art/` never uses `game/`. So the drawing code knows nothing about notes or saving.

### Start and notes

| File | Job |
| --- | --- |
| `index.html` | The page: the canvas, the buttons, the empty dictionary |
| `scripts/main.js` | Loads `notes.js` first, then `game/loop.js`, which pulls in the rest |
| `notes.js` | Every note with its number and rarity, and which numbers belong to each mood |
| `scripts/join-notes.js` | Puts notes into their moods and lists mistakes. The site and the deploy command both use it |
| `styles/main.css` | Colors, fonts and positions of the HTML parts |

### Playing: `scripts/game/`

| File | Job |
| --- | --- |
| `loop.js` | Starts the game and runs the loop |
| `state.js` | Holds which screen is showing and which mood was picked |
| `screens.js` | Switches between home, moods and machine, including the browser’s back button |
| `moods.js` | Turns the rows in `notes.js` into note objects, and hides x notes when they are off |
| `odds.js` | Picks the note, then the three icons that match its rarity |
| `machine.js` | Moves the lever, reels, capsules and gold sparks, and marks the note as found |
| `pulling.js` | Handles taps on the machine: first tap pulls, second tap opens |
| `note-card.js` | Builds the card a note is written on |
| `sparkle.js` | The gold burst around a mythical note |
| `dictionary.js` | The love dictionary: tabs, pages, color filters and search |
| `hearts.js` | The heart button for favorites |
| `collection.js` | Remembers found notes and hearts, and syncs them with the server |
| `sizes.js` | Works out how big everything is and where it stands for this window |
| `layout.js` | Moves the canvas, birds and invisible buttons to those places |
| `draw-scene.js` | Paints whichever screen is showing |
| `scenery.js` | The invisible buttons over things like the plant, dog and magazines |
| `birds.js` | The five birds carrying the machines, and who flies when space is tight |
| `corner-buttons.js` | The pictures on the corner buttons, and show x / hide x |
| `pressing.js` | Makes every button sink and spring back before it acts |
| `mistakes.js` | The red box about `notes.js`, only shown on your computer |
| `helpers.js` | Tiny shared tools, such as picking at random and shuffling |

### Drawing: `scripts/art/`

| File | Job |
| --- | --- |
| `shapes.js` | The pen everything is drawn with: boxes, lines, circles and letter maps |
| `clock.js` | The shared time, plus waves, steps and blinks made from it |
| `pictures.js` | Loads the PNGs and cuts each one into its poses |
| `sprites.js` | Small icons drawn in code: reel icons, capsules, book and arrow |
| `slot-machine.js` | Draws the machine, small or big |
| `home-scene.js` | The home screen’s street, couple and open magazine |
| `sunset-scene.js` | The sunset road behind the birds, and the bird itself |
| `bridge-scene.js` | The bridge, train and gulls behind the big machine |
| `table.js` | The table and everything on it |
| `props.js` | Things used in more than one scene, such as the plant and the small dog |
| `leaves.js` | Leaves that fall when a plant is tapped |
| `taps.js` | What was just tapped and how long its animation lasts |

### On Cloudflare and on your Mac

| File | Job |
| --- | --- |
| `src/index.js` | The Worker: checks the link, hands out files, reads and writes the database |
| `tools/deploy.js` | Checks the notes, then runs the site locally or puts it online |
| `wrangler.jsonc` | Settings for Cloudflare: the site’s name, the files folder and the database |
| `secrets.json` | The two secret keys. It stays on your Mac and out of GitHub |

## Running and deploying

Both commands run `tools/deploy.js`, which first checks `notes.js` for mistakes and stops if it finds any.

| Command | What it does |
| --- | --- |
| `npm run try` | Runs the Worker, the files and a separate practice database on your Mac, at a localhost address |
| `npm run deploy` | Uploads the Worker and the site files in `public/` to Cloudflare, sends the two secret keys, and prints both links |

Cloudflare runs the Worker on its own computers when someone opens the link, so there is no server for you to keep on. `git push` only updates GitHub. The site changes when you run `npm run deploy`.

# Every module, and when it is called

The modules run in four stages: the page opens once, the scene is repainted many times a second, taps start things, and found notes are saved. Each box gives the file, what it does and when it is called.

## 1. The page opens

This happens once each time the site is opened or reloaded.

![Diagram: Once per visit, the page sets itself up (stage 1 · the page opens)](images/chart-0553550babfd662e.png)

+ While loading, each one sets itself up
  + state.js · Starts at home, with the first mood picked
  + collection.js · Reads saved progress from this browser
  + moods.js · Turns rows of notes.js into note objects
  + join-notes.js · Called by moods.js: puts notes in moods, checks them
  + pictures.js · Starts loading the PNGs, cuts them into poses
  + birds.js · Makes the five birds, one button per mood
  + scenery.js · Makes invisible buttons for the plant, dog, etc.
  + corner-buttons.js · Draws the pictures on the corner buttons
  + dictionary.js · Builds the tabs and empty pages
  + pulling.js, pressing.js · Start listening for taps on machine and buttons
+ src/index.js · Checks the key, then hands out the file · When: the browser asks for any file
+ index.html · The empty page, styled by styles/main.css · When: first file to arrive
+ main.js · Starts the code by loading notes.js · When: index.html has been read
+ notes.js OK?
+ mistakes.js · Red box, only on your · Mac. No game starts
+ loop.js · Imports every other module, each one runs once · When: main.js has read notes.js
+ loop.js waits · Holds the first screen until the pictures are here · When: modules are loaded. 8 seconds at most
+ screens.js · Shows the home screen · When: the pictures are ready
+ layout.js, sizes.js · sizes.js measures the window and works out all sizes, then layout.js moves everything into place · When: a screen opens or the window changes size
+ loop.js starts ticking (highlighted) · The scene comes alive. · Next: chart 2
+ collection.js · Asks for her found notes. · Next: chart 4
+ src/index.js → index.html
+ index.html → main.js
+ main.js → notes.js OK?
+ notes.js OK? → mistakes.js: no
+ notes.js OK? → loop.js: yes
+ loop.js → While loading, each one sets itself up
+ While loading, each one sets itself up → loop.js waits
+ loop.js waits → screens.js
+ screens.js → layout.js, sizes.js
+ layout.js, sizes.js → loop.js starts ticking
+ layout.js, sizes.js → collection.js

The shaded boxes are a group, not a strict order. The rule is that a module runs after everything it imports.

## 2. Every frame

This repeats for as long as the site is open.

![Diagram: Every frame: move things, then paint them (stage 2 · every frame)](images/chart-7c3cd90edee787a2.png)

+ They call these to paint the parts
  + table.js · Table and things on it · When: home, machine
  + slot-machine.js · The machine, big or small · When: moods, machine
  + birds.js · Birds with their machines · When: moods
  + props.js · Plants, small dog, taxi · When: home, machine
  + leaves.js · Falling leaves · When: a plant was tapped
  + sprites.js · Reel icons and capsules · When: a machine is drawn
  + pictures.js · Hands over a PNG pose · When: a scene needs one
  + shapes.js · The pen: boxes and lines · When: anything is drawn
+ loop.js · Works out how much time has passed · When: up to 30 times a second
+ taps.js · Holds a timer for each tapped thing. loop.js adds to it · When: every frame, if something was just tapped
+ scenery.js · Slides the magazine open or shut, and tells leaves.js to move any falling leaves · When: every frame, unless a pulled note is open
+ clock.js · Moves the shared time on. Blinks and clouds follow it · When: every frame, unless a pulled note is open
+ birds.js · Decides who is flying when all five don't fit · When: moods screen
+ machine.js · Moves lever, reels and capsules, 24 steps a second · When: machine screen
+ draw-scene.js (highlighted) · Checks which screen is showing and paints it · When: every frame, unless the dictionary or a pulled note is open
+ home-scene.js · Street, couple, open magazine · When: home
+ sunset-scene.js · Sea, road and motorcycle · When: moods
+ bridge-scene.js · Bridge, train and gulls · When: machine
+ loop.js → taps.js
+ taps.js → scenery.js
+ scenery.js → clock.js
+ clock.js → birds.js
+ clock.js → machine.js
+ home-scene.js → They call these to paint the parts
+ sunset-scene.js → They call these to paint the parts
+ bridge-scene.js → They call these to paint the parts
+ They call these to paint the parts → loop.js: next frame
+ draw-scene.js ← birds.js, machine.js
+ draw-scene.js → home-scene.js, sunset-scene.js, bridge-scene.js

The home screen skips both `birds.js` and `machine.js`. If her phone is set to reduce motion, `clock.js` stands still, so the backgrounds do too.

## 3. She taps something

Nothing here runs until a tap. The line down the left leads from `pressing.js` to whichever module owns the button.

![Diagram: Each thing she taps calls its own modules (stage 3 · she taps something)](images/chart-a8a732bfa4e4ac0e.png)

*The text below describes the image above and may be incomplete or inexact.*

+ pressing.js · Sinks the button and springs it back, then passes the tap on to the module that owns the button · When: any button, except things on the table
+ She taps play, a bird or back
+ screens.js · Writes the new screen into state.js, tidies up with · scenery.js, then calls layout.js and sizes.js · When: the screen changes, browser back too
+ She taps the machine
+ pulling.js · First tap pulls, second tap opens the capsule · When: the machine or its lever is tapped
+ machine.js · Starts the pull. Each frame then moves it on · When: pulling.js gets the first tap
+ odds.js · Picks the note, then icons that match its rarity · When: machine.js starts a pull
+ collection.js · Saves the note as found, if it is new (chart 4) · When: the capsule starts to drop
+ note-card.js (highlighted) · Builds the card with the note on it · When: the second tap opens the capsule
+ sparkle.js · Gold burst around it · When: a pulled note is mythical
+ hearts.js · The favorite button, saved by collection.js · When: a card is built
+ She taps the book
+ dictionary.js · Fills the pages with cards and runs the search · When: the book opens, she types a search, or a color or heart is tapped
+ note-card.js, hearts.js · The same card and heart as after a pull · When: she taps a found note in the book
+ She taps show x / hide x
+ corner-buttons.js · Flips the setting and saves it with collection.js. · moods.js then hands out notes with or without x · When: the round corner button is tapped
+ She taps something on the table (no pressing.js)
+ scenery.js · Starts that thing's timer in taps.js, so the next frames play its animation. The magazine opens or shuts · When: the plant, dog, cokes, cards and so on are tapped
+ leaves.js · Drops five leaves · When: the thing she tapped was a plant
+ pulling.js → machine.js
+ machine.js → odds.js
+ odds.js → collection.js
+ collection.js → note-card.js
+ note-card.js → sparkle.js
+ note-card.js → hearts.js
+ dictionary.js → note-card.js, hearts.js
+ scenery.js → leaves.js
+ pressing.js → screens.js; pulling.js; dictionary.js; corner-buttons.js

## 4. Saving

This runs in the background, so she never waits for it.

![Diagram: Only numbers travel to the server and back (stage 4 · saving)](images/chart-b532a74f9afc9bcf.png)

+ collection.js sends · Saves in the browser first, then sends what the server doesn't have yet · When: a new note or a heart, the site opens, she comes back to the tab, or the internet returns
+ src/index.js · Checks the key and picks her database or your test one · When: collection.js asks for the /found address
+ Almanac, a class in src/index.js (highlighted) · Stores one database row per number · When: the key was right
+ collection.js receives · Takes the list, keeping anything still unsent · When: the server answers
+ dictionary.js · Redraws its pages · When: the book is open
+ loop.js · Shows the testing banner · When: it is your test link
+ collection.js sends → src/index.js: note numbers and hearts
+ src/index.js → Almanac, a class in src/index.js
+ Almanac, a class in src/index.js → collection.js receives: the full list
+ collection.js receives → dictionary.js
+ collection.js receives → loop.js

With no internet, the trip stops after the first box. The numbers wait in the browser until the next try.

Two files are not in the charts. `helpers.js` holds tiny tools that most of the `game/` files call all the time. `tools/deploy.js` never runs on the site, only on your Mac when you type `npm run try` or `npm run deploy`.
