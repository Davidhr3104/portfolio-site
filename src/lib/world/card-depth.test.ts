import { describe, expect, it } from "vitest";
import { columnShift, magnetPull, tiltFromPointer } from "./card-depth";

const rect = { left: 100, top: 200, width: 300, height: 200 };

describe("tiltFromPointer: the card leans toward the cursor", () => {
  it("is flat with the cursor in the centre", () => {
    const t = tiltFromPointer(250, 300, rect, 6);
    expect(t.rotateX).toBeCloseTo(0, 5);
    expect(t.rotateY).toBeCloseTo(0, 5);
    expect(t.mx).toBeCloseTo(50, 5);
    expect(t.my).toBeCloseTo(50, 5);
  });
  it("leans right edge toward you when the cursor is on the right", () => {
    expect(tiltFromPointer(400, 300, rect, 6).rotateY).toBeCloseTo(6, 5);
  });
  it("tips the top toward you when the cursor is at the top", () => {
    expect(tiltFromPointer(250, 200, rect, 6).rotateX).toBeCloseTo(6, 5);
  });
  it("never exceeds the max angle, even outside the card", () => {
    const t = tiltFromPointer(5000, -5000, rect, 6);
    expect(Math.abs(t.rotateX)).toBeLessThanOrEqual(6);
    expect(Math.abs(t.rotateY)).toBeLessThanOrEqual(6);
    expect(t.mx).toBe(100);
    expect(t.my).toBe(0);
  });
  it("stays flat for an empty rect instead of producing NaN", () => {
    const t = tiltFromPointer(10, 10, { left: 0, top: 0, width: 0, height: 0 }, 6);
    expect(t).toEqual({ rotateX: 0, rotateY: 0, mx: 50, my: 50 });
  });
});

describe("columnShift: columns drift at slightly different speeds", () => {
  it("is zero when the grid is centred on screen", () => {
    expect(columnShift(0, 3, 0, 20)).toBe(0);
    expect(columnShift(2, 3, 0, 20)).toBe(0);
  });
  it("moves outer columns in opposite directions and leaves the middle one still", () => {
    expect(columnShift(0, 3, 1, 20)).toBeCloseTo(-20, 5);
    expect(columnShift(1, 3, 1, 20)).toBeCloseTo(0, 5);
    expect(columnShift(2, 3, 1, 20)).toBeCloseTo(20, 5);
  });
  it("clamps the offset to -1..1 and handles a single column", () => {
    expect(columnShift(2, 3, 9, 20)).toBeCloseTo(20, 5);
    expect(columnShift(0, 1, 1, 20)).toBe(0);
  });
});

describe("magnetPull: a button leans toward a nearby cursor", () => {
  it("does nothing when the cursor is outside the radius", () => {
    expect(magnetPull(200, 0, 120, 6)).toEqual({ x: 0, y: 0 });
  });
  it("moves toward the cursor, never more than the max", () => {
    const m = magnetPull(40, -20, 120, 6);
    expect(m.x).toBeGreaterThan(0);
    expect(m.y).toBeLessThan(0);
    expect(Math.hypot(m.x, m.y)).toBeLessThanOrEqual(6 + 1e-9);
  });
  it("is gentle at the edge of the radius and fades smoothly to zero there", () => {
    const edge = magnetPull(119, 0, 120, 6);
    expect(Math.abs(edge.x)).toBeLessThan(0.5);
  });
  it("stays still with the cursor dead centre or a bad radius", () => {
    expect(magnetPull(0, 0, 120, 6)).toEqual({ x: 0, y: 0 });
    expect(magnetPull(10, 10, 0, 6)).toEqual({ x: 0, y: 0 });
  });
});
