// SAMPLE NOTES. Copy this file to notes.js and put your own notes in the copy.
// notes.js is listed in .gitignore, so your real notes are never uploaded.
//
// Everything inside the machines lives in this file.
//
// One note per line:   [number, tier, "text"]
//   number  the note's number in your original list. Her almanac remembers notes by
//           number, so you can reword a note, move it to another mood or change its tier
//           and she keeps it. Give a brand new note a number nobody has used (367, 368 ...).
//   tier    C = common (blue), R = rare (red), M = mythical (gold)
//
// A note can have a fourth item:
//   X           only appears after pressing "show x" on the site
//   sameAs(41)  hidden, because it says nearly the same thing as note 41.
//               Delete the sameAs(...) part to bring it back.

// Whether X notes show the first time the site is opened on a device.
const START_WITH_X = false;

// How often the reels land on each result follows the notes in the mood: 1 gold note out of
// 64 means a 1 in 64 chance of gold. Changing a note's tier changes the odds by itself.
//   mythical  the mood's icon three times
//   rare      the mood's icon twice in a row
//   common    anything else

// What happens when a mood has no unfound notes left in the tier the reels landed on.
//   "replay"  she gets one she already has from that tier
//   "new"     the reels land on a tier that still has unfound notes, while any are left
const WHEN_TIER_IS_DONE = "replay";

const C = "common", R = "rare", M = "mythical", X = "x";
const sameAs = n => "same as " + n;

// icon and fillers are drawings in sprites.js. Anything in alsoIcon counts the same as icon.
// A machine needs at least two fillers.
const MACHINES = [
  {
    id: "miss-me", label: "when you miss me", plate: "miss me",
    icon: "grapes", alsoIcon: ["greengrapes"], fillers: ["cherry", "strawberry", "orange"],
    notes: [
      [1, C, "sample note 1"],
      [2, C, "sample note 2"],
      [3, C, "sample note 3"],
      [4, C, "sample note 4"],
      [5, C, "sample note 5"],
      [6, C, "sample note 6"],
      [7, R, "sample note 7"],
      [8, R, "sample note 8"],
      [9, M, "sample note 9"],
    ],
  },
  {
    id: "insecure", label: "when you feel insecure", plate: "feel insecure",
    icon: "sun", fillers: ["moon", "star", "cloud"],
    notes: [
      [10, C, "sample note 10"],
      [11, C, "sample note 11"],
      [12, C, "sample note 12"],
      [13, C, "sample note 13"],
      [14, C, "sample note 14"],
      [15, C, "sample note 15"],
      [16, R, "sample note 16"],
      [17, R, "sample note 17"],
      [18, M, "sample note 18"],
    ],
  },
  {
    id: "smile", label: "when you want to smile", plate: "want to smile",
    icon: "frog", fillers: ["dragon", "dog", "owl"],
    notes: [
      [19, C, "sample note 19"],
      [20, C, "sample note 20"],
      [21, C, "sample note 21"],
      [22, C, "sample note 22"],
      [23, C, "sample note 23"],
      [24, C, "sample note 24"],
      [25, R, "sample note 25"],
      [26, R, "sample note 26"],
      [27, M, "sample note 27"],
    ],
  },
  {
    id: "fighting", label: "when we're fighting", plate: "we're fighting",
    icon: "chocolate", fillers: ["flower", "cash", "hands"],
    notes: [
      [28, C, "sample note 28"],
      [29, C, "sample note 29"],
      [30, C, "sample note 30"],
      [31, C, "sample note 31"],
      [32, C, "sample note 32"],
      [33, C, "sample note 33"],
      [34, R, "sample note 34"],
      [35, R, "sample note 35"],
      [36, M, "sample note 36"],
    ],
  },
  {
    id: "surprise", label: "surprise me", plate: "surprise me",
    icon: "gift", fillers: ["balloon", "cake", "letter"],
    notes: [],   // leave this empty: a machine with no notes gives a random one from all the others
  },
];
