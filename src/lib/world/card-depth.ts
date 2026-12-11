const clamp = (x: number, lo: number, hi: number) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0);

type Rect = { left: number; top: number; width: number; height: number };

/**
 * Cursor over a card → how far it leans (degrees) and where its spotlight sits (% of the card).
 * Positive rotateY lifts the right edge toward the viewer; positive rotateX lifts the top edge.
 */
export function tiltFromPointer(x: number, y: number, rect: Rect, maxDeg: number) {
  if (!(rect.width > 0) || !(rect.height > 0)) return { rotateX: 0, rotateY: 0, mx: 50, my: 50 };
  const u = clamp((x - rect.left) / rect.width, 0, 1);
  const v = clamp((y - rect.top) / rect.height, 0, 1);
  return {
    rotateX: (0.5 - v) * 2 * maxDeg,
    rotateY: (u - 0.5) * 2 * maxDeg,
    mx: u * 100,
    my: v * 100,
  };
}

/**
 * Vertical drift (px) of a grid column. `offset` is how far the grid centre is from the screen
 * centre, -1..1; the middle column stays put and the outer ones move in opposite directions.
 */
export function columnShift(column: number, columns: number, offset: number, maxPx: number) {
  if (columns <= 1) return 0;
  const side = (column / (columns - 1)) * 2 - 1;
  const shift = side * clamp(offset, -1, 1) * maxPx;
  return shift === 0 ? 0 : shift; // no -0
}

/**
 * Cursor offset from a button's centre → how far the button leans toward it (px).
 * Strongest midway, fading to zero at `radius`; never more than `max`.
 */
export function magnetPull(dx: number, dy: number, radius: number, max: number) {
  const d = Math.hypot(dx, dy);
  if (!(radius > 0) || d === 0 || d >= radius) return { x: 0, y: 0 };
  const falloff = Math.sin((1 - d / radius) * Math.PI * 0.5);
  const len = Math.min(max, d * 0.35) * falloff;
  return { x: (dx / d) * len, y: (dy / d) * len };
}
