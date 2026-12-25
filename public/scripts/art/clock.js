// "now" is the clock in seconds that all the movement in the scenes follows. The game loop moves it on.
// Every movement repeats within LOOP, so the scenes loop without a jump.

export let now = 0;
export const LOOP = 16;
export const wave = (period, phase = 0) => Math.sin((now / period + phase) * 2 * Math.PI);
export const step = (period, n, phase = 0) => Math.floor(((((now / period + phase) % 1) + 1) % 1) * n + 1e-6) % n;
// mouth flap for someone talking: open or shut, uneven like speech
export const talk = (seed = 0) => '1011010110010110'[(step(2, 16) + seed * 5) % 16] == '1';
// a double blink, then a single one, every few seconds
export const blink = (phase = 0) => [0, 2, 16].includes(step(16 / 3, 32, phase));
export const setClock = (seconds) => { now = seconds; };
