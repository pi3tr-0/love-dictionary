// The leaves that fall off a plant when it is tapped.

let leaves = [];
// five leaves start somewhere in [x, width] and [y, height], and each lands somewhere in floor, [y, height]. The big plant has big ones
export const shed = ([x, wide], [y, tall], [floor, deep], big = false) => {
  for (let i = 0; i < 5; i++)
    leaves.push({
      x: x + Math.random() * wide,
      y: y + Math.random() * tall,
      to: floor + Math.random() * deep,
      t: -Math.random() * 0.35,
      way: Math.random() * 7,
      big,
      c: ['#58b368', '#3c944e', '#7ccb7a'][i % 3],
    });
  leaves = leaves.slice(-40);
};
// a leaf sways down to the table, rests there and fades
const FALL = 22, REST = 0.9, FADE = 0.6;
export const dropLeaves = (p) => {
  for (const l of leaves) {
    if (l.t < 0) continue;
    const lands = (l.to - l.y) / FALL,
      t = Math.min(l.t, lands),
      x = Math.round(l.x + 4 * Math.sin(l.way + t * 3.4)),
      y = Math.round(l.y + t * FALL),
      tilt = l.t < lands && Math.sin(l.way + t * 6.8) > 0;
    p.g.globalAlpha = Math.ceil(4 * Math.min(1, Math.max(0, (lands + REST + FADE - l.t) / FADE))) / 4;
    if (l.big) p.r(tilt ? x - 2 : x, y - 1, 4, 1, l.c);
    p.r(x, y, l.big ? 5 : 3, 1, l.c);
    p.r(tilt ? x + 1 : x - 1, y + (tilt && !l.big ? -1 : 1), l.big ? 4 : 3, 1, '#1f5c33');
    p.g.globalAlpha = 1;
  }
};
export const moveLeaves = (dt) => {
  for (const l of leaves) l.t += dt;
  leaves = leaves.filter((l) => l.t < (l.to - l.y) / FALL + REST + FADE);
};
export const clearLeaves = () => { leaves = []; };
