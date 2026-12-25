// SAMPLE NOTES. Copy this file to notes.js and put your own notes in the copy.
// notes.js is listed in .gitignore, so your real notes are never uploaded.
//
// Everything inside the machines lives in this file, in two tables:
//   NOTES     every note, once:  [number, rarity, "text"]
//   MACHINES  each mood, with only the numbers of the notes in it
//
// To add a note:
//   1. Add a line at the end of NOTES, using the next number.
//   2. Add that number to one machine's list.
//   If you slip (a number used twice, a note in no machine), a red box says so when you open
//   the site with "npm run try", and "npm run deploy" stops before anything goes online.
//
//   number  never changes and never gets reused, because her dictionary remembers notes by it.
//           You can reword a note, move its number to another machine or change its rarity,
//           and she keeps it.
//   rarity  C = common (blue), R = rare (red), M = mythical (gold)
//   text    inside "double quotes". To use a double quote in the note itself, write \"
//
// A note can have a fourth item:
//   X           only appears after pressing "show x" on the site
//   sameAs(41)  hidden, because it says nearly the same thing as note 41.
//               Delete the sameAs(...) part to bring it back.

// Whether X notes show the first time the site is opened on a device.
export const START_WITH_X = false;

// How often the reels land on each result follows the notes in the mood: 1 gold note out of
// 64 means a 1 in 64 chance of gold. Changing a note's rarity changes the odds by itself.
//   mythical  the mood's icon three times
//   rare      the mood's icon twice in a row
//   common    anything else

// What happens when a mood has no unfound notes left in the rarity the reels landed on.
//   "replay"  she gets one she already has from that rarity
//   "new"     the reels land on a rarity that still has unfound notes, while any are left
export const WHEN_TIER_IS_DONE = "replay";

export const X = "x";
const C = "common", R = "rare", M = "mythical";
const sameAs = n => "same as " + n;

export const NOTES = [
  [1, C, "sample note 1"],
  [2, C, "sample note 2"],
  [3, C, "sample note 3"],
  [4, C, "sample note 4"],
  [5, C, "sample note 5"],
  [6, C, "sample note 6"],
  [7, R, "sample note 7"],
  [8, R, "sample note 8"],
  [9, M, "sample note 9"],
  [10, C, "sample note 10"],
  [11, C, "sample note 11"],
  [12, C, "sample note 12"],
  [13, C, "sample note 13"],
  [14, C, "sample note 14"],
  [15, C, "sample note 15"],
  [16, R, "sample note 16"],
  [17, R, "sample note 17"],
  [18, M, "sample note 18"],
  [19, C, "sample note 19"],
  [20, C, "sample note 20"],
  [21, C, "sample note 21"],
  [22, C, "sample note 22"],
  [23, C, "sample note 23"],
  [24, C, "sample note 24"],
  [25, R, "sample note 25"],
  [26, R, "sample note 26"],
  [27, M, "sample note 27"],
  [28, C, "sample note 28"],
  [29, C, "sample note 29"],
  [30, C, "sample note 30"],
  [31, C, "sample note 31"],
  [32, C, "sample note 32"],
  [33, C, "sample note 33"],
  [34, R, "sample note 34"],
  [35, R, "sample note 35"],
  [36, M, "sample note 36"],
];

// icon and fillers are drawings in scripts/art/sprites.js. Anything in alsoIcon counts the same as icon.
// A machine needs at least two fillers. notes holds numbers from NOTES, in any order.
export const MACHINES = [
  {
    id: "miss-me", label: "when you miss me", plate: "miss me",
    icon: "grapes", alsoIcon: ["greengrapes"], fillers: ["cherry", "strawberry", "orange"],
    notes: [
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ],
  },
  {
    id: "insecure", label: "when you feel insecure", plate: "feel insecure",
    icon: "sun", fillers: ["moon", "star", "cloud"],
    notes: [
      10, 11, 12, 13, 14, 15, 16, 17, 18,
    ],
  },
  {
    id: "smile", label: "when you want to smile", plate: "want to smile",
    icon: "frog", fillers: ["dragon", "dog", "owl"],
    notes: [
      19, 20, 21, 22, 23, 24, 25, 26, 27,
    ],
  },
  {
    id: "fighting", label: "when we're fighting", plate: "we're fighting",
    icon: "chocolate", fillers: ["flower", "cash", "hands"],
    notes: [
      28, 29, 30, 31, 32, 33, 34, 35, 36,
    ],
  },
  {
    id: "surprise", label: "surprise me", plate: "surprise me",
    icon: "gift", fillers: ["balloon", "cake", "letter"],
    notes: [],   // leave this empty: a machine with no notes gives a random one from all the others
  },
];
