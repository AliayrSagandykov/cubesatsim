// Game clock: wall time minus every paused interval. All gameplay timers (heat, solder fill, cooling, idle hints)
// read gnow() so that pausing freezes them exactly; gtimeout() is a setTimeout that waits while the game is paused.
// Several windows may stop the clock at once (pause menu, handbook, help): it runs again when the last one lets go.
// Must not be used for the look of the page (CSS animations run on real time).
let offset = 0; // ms spent paused so far
let pausedAt = null; // performance.now() when the current pause began
const holders = new Set(); // who keeps the clock stopped
const timers = new Set(); // running gtimeout()s: { fn, left, from, id }
export const gnow = () => ((pausedAt ?? performance.now()) - offset) / 1000;
export const isPaused = () => pausedAt !== null;
const arm = (x) => {
  x.from = performance.now();
  x.id = setTimeout(() => {
    timers.delete(x);
    x.fn();
  }, x.left);
};
export function gtimeout(fn, ms) {
  const x = { fn, left: ms, from: 0, id: 0 };
  timers.add(x);
  if (!isPaused()) arm(x);
  return x;
}
export function gclear(x) {
  if (!x) return;
  clearTimeout(x.id);
  timers.delete(x);
}
export function pauseClock(who = 'pause') {
  holders.add(who);
  if (pausedAt !== null) return;
  pausedAt = performance.now();
  for (const x of timers) {
    clearTimeout(x.id);
    x.left = Math.max(0, x.left - (pausedAt - x.from));
  }
}
export function resumeClock(who = 'pause') {
  holders.delete(who);
  if (pausedAt === null || holders.size) return;
  offset += performance.now() - pausedAt;
  pausedAt = null;
  for (const x of timers) arm(x);
}
