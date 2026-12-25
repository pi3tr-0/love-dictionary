// What has been tapped in a scene, and how long its little animation lasts.

// seconds since each was tapped; the game loop counts them up and forgets them when they are over
export const playing = {};
export const ACT = {
  ball: { ends: 1.75, again: 0.66 },
  cheers: { ends: 1.25, again: 1.25 },
  tickets: { ends: 1.35, again: 1.35 },
  cards: { ends: 2.4, again: 0.3 },
  dog: { ends: 2.4, again: 0.5 },
  diamond: { ends: 1.3, again: 0.3 },
  pad: { ends: 2.7, again: 2.7 },
  // on the pull screen
  pup: { ends: 2.4, again: 0.5 },
  // on both
  fern: { ends: 0.9, again: 0.2 },
};
// the magazine stays open until it is tapped again. k is how far open it is
export const issue = { open: false, k: 0 };
// a tapped plant shakes, less and less
export const rustle = () => (playing.fern === undefined ? 0 : Math.sin(playing.fern * 28) * (1 - playing.fern / ACT.fern.ends));
// how high a thing is after hops of [seconds, height], and whether it is just touching down
export const hops = (t, list) => {
  if (t === undefined) return { up: 0 };
  for (const [s, high] of list) {
    if (t < s) {
      const k = t / s;
      return { up: Math.round(high * 4 * k * (1 - k)), land: (k < 0.06 || k > 0.94) && high > 5 };
    }
    t -= s;
  }
  return { up: 0 };
};
// eased steps between [seconds, ...values]
export const ease = (k) => k * k * (3 - 2 * k);
export const tween = (t, keys) => {
  if (t === undefined) return keys[0].slice(1);
  let i = keys.findIndex((k) => k[0] > t);
  if (i < 0) return keys.at(-1).slice(1);
  const a = keys[i - 1], b = keys[i], k = ease((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
};
