/**
 * The "quiet zone": a soft vertical column in the middle of the screen, where the page text
 * lives, in which the 3D elements fade almost out. The sides keep the full scene.
 * The same numbers drive the TypeScript version (tested) and the GLSL version (rendered).
 */

/** Distance from the screen centre (0..0.5 of the width) inside which elements are at their dimmest. */
const INNER = 0.12;
/** Distance from the centre beyond which elements are at full strength. */
const OUTER = 0.36;
/** Strength left in the very centre: faint traces, never a hard hole. */
const MIN = 0.12;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Strength 0..1 for a point at horizontal screen position x (0 = left edge, 1 = right edge). */
export function quietMask(x: number): number {
  const d = Math.abs(Math.min(1, Math.max(0, x)) - 0.5);
  return MIN + (1 - MIN) * smoothstep(INNER, OUTER, d);
}

const f = (n: number) => n.toFixed(4);

/** GLSL twin of quietMask, reading the drawing-buffer size from the shared uQuietRes uniform. */
export const QUIET_GLSL = /* glsl */ `
uniform vec2 uQuietRes;
float quietMask(vec2 fragCoord) {
  float x = clamp(fragCoord.x / max(uQuietRes.x, 1.0), 0.0, 1.0);
  float d = abs(x - 0.5);
  return ${f(MIN)} + ${f(1 - MIN)} * smoothstep(${f(INNER)}, ${f(OUTER)}, d);
}
`;
