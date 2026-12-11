export type RGB = [number, number, number];
type Stop = { at: number; top: RGB; mid: RGB; horizon: RGB };

/**
 * The sky's journey down the page (docs/plans/2026-12-11-intro-and-sky.md): midnight blue,
 * indigo, violet dusk, magenta dusk, sunset. Colours are final display values (0..1 sRGB).
 */
const STOPS: Stop[] = [
  { at: 0, top: [0.008, 0.012, 0.035], mid: [0.02, 0.04, 0.11], horizon: [0.03, 0.06, 0.16] },
  { at: 0.35, top: [0.012, 0.012, 0.045], mid: [0.05, 0.04, 0.16], horizon: [0.08, 0.06, 0.22] },
  { at: 0.6, top: [0.015, 0.01, 0.04], mid: [0.1, 0.04, 0.17], horizon: [0.2, 0.07, 0.24] },
  { at: 0.8, top: [0.015, 0.01, 0.035], mid: [0.16, 0.05, 0.16], horizon: [0.36, 0.11, 0.17] },
  { at: 1, top: [0.012, 0.014, 0.04], mid: [0.2, 0.06, 0.12], horizon: [0.55, 0.22, 0.08] },
];

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function skyPalette(mood: number) {
  const m = clamp01(mood);
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1].at <= m) i++;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  const t = Math.min(1, (m - a.at) / (b.at - a.at));
  return { top: mixRGB(a.top, b.top, t), mid: mixRGB(a.mid, b.mid, t), horizon: mixRGB(a.horizon, b.horizon, t) };
}

/** WCAG relative luminance of an sRGB colour (0..1 channels). */
export function luminance([r, g, b]: RGB) {
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastWithWhite(c: RGB) {
  return 1.05 / (luminance(c) + 0.05);
}
