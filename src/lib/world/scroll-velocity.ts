/** Viewports per second that count as a full-energy scroll. */
const FULL_SPEED = 3;
/** How fast the energy follows a faster scroll, per second. */
const RISE = 12;
/** How fast it settles once the scroll slows, per second (slower than RISE, so it lingers). */
const FALL = 2.5;
/** Longest frame we trust; a hidden tab can report seconds-long frames. */
const MAX_DT = 0.1;

/**
 * Smooth 0..1 "how hard is the page being scrolled" value, updated once per frame.
 * Direction does not matter; it rises fast and calms down slowly.
 */
export function scrollEnergy(prev: number, scrollDeltaPx: number, dt: number, viewportPx: number): number {
  if (!(viewportPx > 0)) throw new Error(`scrollEnergy needs a positive viewport height, got ${viewportPx}`);
  if (!(dt > 0)) return prev;
  const step = Math.min(dt, MAX_DT);
  const speed = Math.abs(scrollDeltaPx) / viewportPx / step;
  const target = Math.min(1, speed / FULL_SPEED);
  const rate = target > prev ? RISE : FALL;
  const next = prev + (target - prev) * (1 - Math.exp(-rate * step));
  return Math.min(1, Math.max(0, next));
}
