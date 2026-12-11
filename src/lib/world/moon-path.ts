const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/**
 * Screen position of the foreground moon for a page progress of 0..1, in normalised device
 * coordinates. It lives in the right margin (clear of the centred text) and rises slowly as the
 * page is read, with a gentle sway, so it drifts at a different speed than the content.
 */
export function moonScreen(progress: number) {
  const p = clamp01(progress);
  return {
    x: 0.78 + 0.08 * Math.sin(p * Math.PI * 3),
    y: -0.7 + 1.4 * p,
  };
}
