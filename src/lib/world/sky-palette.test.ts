import { describe, expect, it } from "vitest";
import { contrastWithWhite, luminance, skyPalette } from "./sky-palette";

const step = 0.01;

describe("skyPalette: midnight blue at the top of the page, sunset at Contact", () => {
  it("is midnight blue at mood 0 (blue dominates everywhere)", () => {
    const s = skyPalette(0);
    for (const c of [s.top, s.mid, s.horizon]) expect(c[2]).toBeGreaterThan(Math.max(c[0], c[1]));
  });

  it("is a sunset at mood 1 (the horizon is warm: red > green > blue)", () => {
    const h = skyPalette(1).horizon;
    expect(h[0]).toBeGreaterThan(h[1]);
    expect(h[1]).toBeGreaterThan(h[2]);
  });

  it("passes through violet dusk in the middle (red and blue both above green)", () => {
    const m = skyPalette(0.6).mid;
    expect(m[0]).toBeGreaterThan(m[1]);
    expect(m[2]).toBeGreaterThan(m[1]);
  });

  it("changes continuously", () => {
    for (let x = 0; x < 1; x += step) {
      const a = skyPalette(x).horizon;
      const b = skyPalette(x + step).horizon;
      expect(Math.max(...a.map((v, i) => Math.abs(v - b[i])))).toBeLessThan(0.03);
    }
  });

  it("never gets bright enough to hurt white text (contrast ≥ 7:1 at every mood)", () => {
    for (let x = 0; x <= 1.0001; x += step) {
      const s = skyPalette(x);
      for (const c of [s.top, s.mid, s.horizon]) expect(contrastWithWhite(c)).toBeGreaterThanOrEqual(7);
    }
  });

  it("clamps outside 0..1 and treats NaN as midnight", () => {
    expect(skyPalette(-3)).toEqual(skyPalette(0));
    expect(skyPalette(4)).toEqual(skyPalette(1));
    expect(skyPalette(Number.NaN)).toEqual(skyPalette(0));
  });
});

describe("luminance / contrast helpers (WCAG)", () => {
  it("white on black is 21:1", () => {
    expect(contrastWithWhite([0, 0, 0])).toBeCloseTo(21, 5);
    expect(luminance([1, 1, 1])).toBeCloseTo(1, 5);
  });
});
