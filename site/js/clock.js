// Game clock: wall time minus every paused interval. All gameplay timers (heat, solder fill, cooling, idle hints)
// read gnow() so that pausing freezes them exactly.
// Must not be used for the look of the page (CSS animations run on real time).
let offset = 0; // ms spent paused so far
let pausedAt = null; // performance.now() when the current pause began
export const gnow = () => ((pausedAt ?? performance.now()) - offset) / 1000;
export const isPaused = () => pausedAt !== null;
export function pauseClock() {
  if (pausedAt === null) pausedAt = performance.now();
}
export function resumeClock() {
  if (pausedAt !== null) {
    offset += performance.now() - pausedAt;
    pausedAt = null;
  }
}
