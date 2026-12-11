import { describe, expect, it } from "vitest";
import { INTRO_SECONDS, introProgress } from "./intro";

describe("introProgress: the opening camera glide", () => {
  it("starts at 0 and ends at 1 after the intro duration", () => {
    expect(introProgress(0)).toBe(0);
    expect(introProgress(INTRO_SECONDS)).toBe(1);
    expect(introProgress(INTRO_SECONDS * 3)).toBe(1);
  });
  it("eases out: most of the move happens early, the landing is soft", () => {
    expect(introProgress(INTRO_SECONDS / 2)).toBeGreaterThan(0.75);
    const late = introProgress(INTRO_SECONDS * 0.95) - introProgress(INTRO_SECONDS * 0.9);
    const early = introProgress(INTRO_SECONDS * 0.1) - introProgress(INTRO_SECONDS * 0.05);
    expect(late).toBeLessThan(early);
  });
  it("never goes backwards", () => {
    let prev = 0;
    for (let t = 0; t <= INTRO_SECONDS; t += 0.02) {
      const v = introProgress(t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
  it("treats negative or NaN time as not started", () => {
    expect(introProgress(-1)).toBe(0);
    expect(introProgress(Number.NaN)).toBe(0);
  });
});
