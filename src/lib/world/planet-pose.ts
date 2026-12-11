/** Radius of the planet sphere in world units (before scroll scaling). */
export const PLANET_RADIUS = 6;

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** Hero leaving the screen: zooms in slightly, drifts up and fades (page-1 reference motion). */
export function heroExit(scrollY: number, viewportPx: number) {
  if (!(viewportPx > 0)) throw new Error(`heroExit needs a positive viewport height, got ${viewportPx}`);
  const t = clamp01(scrollY / (viewportPx * 0.75));
  return { scale: 1 + 0.15 * t, y: 0 - 40 * t, opacity: Math.max(0, 1 - 1.35 * t) };
}

/** A card entering from below: leans back 11° and settles flat once a quarter of the screen in. */
export function tiltIn(rectTop: number, viewportPx: number) {
  if (!(viewportPx > 0)) throw new Error(`tiltIn needs a positive viewport height, got ${viewportPx}`);
  const enter = clamp01((viewportPx - rectTop) / (viewportPx * 0.75));
  return { rotateX: (1 - enter) * 11, scale: 0.94 + 0.06 * enter };
}
