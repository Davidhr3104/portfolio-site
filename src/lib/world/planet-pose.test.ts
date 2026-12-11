import { describe, expect, it } from "vitest";
import { heroExit, tiltIn } from "./planet-pose";

describe("heroExit: the hero zooms and fades as it leaves the screen", () => {
  it("is untouched at the top of the page", () => {
    expect(heroExit(0, 800)).toEqual({ scale: 1, y: 0, opacity: 1 });
  });
  it("is fully gone after scrolling most of a screen", () => {
    expect(heroExit(800, 800).opacity).toBe(0);
  });
  it("grows a little and moves up while fading", () => {
    const mid = heroExit(300, 800);
    expect(mid.scale).toBeGreaterThan(1);
    expect(mid.scale).toBeLessThan(1.2);
    expect(mid.y).toBeLessThan(0);
    expect(mid.opacity).toBeGreaterThan(0);
    expect(mid.opacity).toBeLessThan(1);
  });
  it("refuses a non-positive viewport", () => {
    expect(() => heroExit(10, 0)).toThrow(/viewport/);
  });
});

describe("tiltIn: a card leans back while entering and settles flat", () => {
  it("is tilted while still below the screen", () => {
    expect(tiltIn(900, 800).rotateX).toBeCloseTo(11, 5);
  });
  it("is flat once well inside the screen", () => {
    expect(tiltIn(100, 800)).toEqual({ rotateX: 0, scale: 1 });
  });
  it("is in between halfway in", () => {
    const t = tiltIn(500, 800);
    expect(t.rotateX).toBeGreaterThan(0);
    expect(t.rotateX).toBeLessThan(11);
    expect(t.scale).toBeGreaterThan(0.94);
    expect(t.scale).toBeLessThan(1);
  });
});
