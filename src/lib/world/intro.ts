/** Length of the opening camera glide, seconds. */
export const INTRO_SECONDS = 1.4;

/** 0..1 progress of the opening glide, eased out (cubic) so it lands softly. */
export function introProgress(elapsed: number) {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return 0;
  const t = Math.min(1, elapsed / INTRO_SECONDS);
  return 1 - (1 - t) ** 3;
}
