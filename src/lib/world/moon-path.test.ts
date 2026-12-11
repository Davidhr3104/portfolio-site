import { describe, expect, it } from "vitest";
import { moonScreen } from "./moon-path";

describe("moonScreen: where the foreground moon sits on screen (-1..1 each axis)", () => {
  it("stays in the right margin, away from the text column, the whole page", () => {
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const m = moonScreen(p);
      expect(m.x).toBeGreaterThanOrEqual(0.66);
      expect(m.x).toBeLessThanOrEqual(0.9);
      expect(Math.abs(m.y)).toBeLessThanOrEqual(0.8);
    }
  });
  it("rises as the page scrolls (parallax against the content)", () => {
    expect(moonScreen(1).y).toBeGreaterThan(moonScreen(0).y + 0.8);
  });
  it("moves continuously", () => {
    for (let p = 0; p < 1; p += 0.002) {
      const a = moonScreen(p);
      const b = moonScreen(p + 0.002);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.02);
    }
  });
  it("treats NaN as the top of the page", () => {
    expect(moonScreen(Number.NaN)).toEqual(moonScreen(0));
  });
});
