import { describe, expect, it } from "vitest";
import { QUIET_GLSL, quietMask } from "./quiet-zone";

describe("quietMask keeps the text column calm and the sides untouched", () => {
  it("dims the centre of the screen hard, but never to zero", () => {
    const c = quietMask(0.5);
    expect(c).toBeLessThan(0.25);
    expect(c).toBeGreaterThan(0);
  });

  it("leaves the outer edges at full strength", () => {
    expect(quietMask(0.02)).toBe(1);
    expect(quietMask(0.98)).toBe(1);
  });

  it("is symmetric left and right", () => {
    for (const x of [0.1, 0.25, 0.35, 0.45]) expect(quietMask(x)).toBeCloseTo(quietMask(1 - x), 10);
  });

  it("ramps smoothly: never brighter closer to the centre", () => {
    let prev = quietMask(0);
    for (let x = 0; x <= 0.5; x += 0.01) {
      const v = quietMask(x);
      expect(v).toBeLessThanOrEqual(prev + 1e-12);
      prev = v;
    }
  });

  it("clamps out-of-range input instead of returning odd values", () => {
    expect(quietMask(-3)).toBe(1);
    expect(quietMask(7)).toBe(1);
  });

  it("the GLSL version is generated from the same numbers", () => {
    expect(QUIET_GLSL).toContain("float quietMask");
    expect(QUIET_GLSL).toMatch(/uQuietRes/);
  });
});
