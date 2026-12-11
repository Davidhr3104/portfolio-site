import { describe, expect, it } from "vitest";
import { scrollEnergy } from "./scroll-velocity";

const VH = 1000;

describe("scrollEnergy turns raw scroll deltas into a smooth 0..1 energy", () => {
  it("stays at 0 when the page is not scrolling", () => {
    expect(scrollEnergy(0, 0, 1 / 60, VH)).toBe(0);
  });

  it("rises quickly while scrolling", () => {
    let e = 0;
    // one viewport per second for a quarter second
    for (let i = 0; i < 15; i++) e = scrollEnergy(e, VH / 60, 1 / 60, VH);
    expect(e).toBeGreaterThan(0.2);
  });

  it("never goes above 1, however fast the scroll", () => {
    let e = 0;
    for (let i = 0; i < 120; i++) e = scrollEnergy(e, VH * 50, 1 / 60, VH);
    expect(e).toBeLessThanOrEqual(1);
    expect(e).toBeGreaterThan(0.95);
  });

  it("treats scrolling up the same as scrolling down", () => {
    const down = scrollEnergy(0, 300, 1 / 60, VH);
    const up = scrollEnergy(0, -300, 1 / 60, VH);
    expect(up).toBeCloseTo(down, 10);
  });

  it("calms down slower than it rises once the scroll stops", () => {
    const afterRise = scrollEnergy(0, VH * 50, 0.1, VH);
    const afterFall = 1 - scrollEnergy(1, 0, 0.1, VH);
    expect(afterRise).toBeGreaterThan(afterFall);
  });

  it("decays to almost nothing after a couple of idle seconds", () => {
    let e = 1;
    for (let i = 0; i < 180; i++) e = scrollEnergy(e, 0, 1 / 60, VH);
    expect(e).toBeLessThan(0.02);
  });

  it("keeps the previous value on a zero or negative frame time", () => {
    expect(scrollEnergy(0.4, 500, 0, VH)).toBe(0.4);
    expect(scrollEnergy(0.4, 500, -1, VH)).toBe(0.4);
  });

  it("caps very long frames (tab was hidden) so one frame cannot jump to 1", () => {
    expect(scrollEnergy(0, 200, 5, VH)).toBeLessThan(0.5);
  });

  it("refuses a non-positive viewport instead of returning NaN", () => {
    expect(() => scrollEnergy(0, 10, 1 / 60, 0)).toThrow(/viewport/);
  });
});
