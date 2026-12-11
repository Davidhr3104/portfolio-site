import { describe, expect, it } from "vitest";
import { holdEase, poseAt, sectionProgress, type Waypoint } from "./scroll-path";

const tops = [0, 800, 2000, 3000];

describe("sectionProgress maps real scroll position to a fractional stop index", () => {
  it("is 0 above the first section", () => expect(sectionProgress(-50, tops)).toBe(0));
  it("is exactly i when a section top is at the viewport top", () => {
    expect(sectionProgress(800, tops)).toBe(1);
    expect(sectionProgress(2000, tops)).toBe(2);
  });
  it("is fractional between two sections, measured against their real distance", () => {
    expect(sectionProgress(400, tops)).toBeCloseTo(0.5, 5);
    expect(sectionProgress(1400, tops)).toBeCloseTo(1.5, 5);
  });
  it("clamps to the last stop past the end", () => expect(sectionProgress(99999, tops)).toBe(3));
  it("a single section never moves", () => expect(sectionProgress(500, [0])).toBe(0));
  it("an empty list is 0 rather than NaN", () => expect(sectionProgress(500, [])).toBe(0));
  it("sections with equal tops do not divide by zero", () => {
    expect(Number.isFinite(sectionProgress(100, [0, 0, 500]))).toBe(true);
  });
});

describe("holdEase makes the camera dwell at each stop", () => {
  it("keeps the endpoints", () => {
    expect(holdEase(0)).toBe(0);
    expect(holdEase(1)).toBe(1);
  });
  it("is slower than linear near the ends and symmetric in the middle", () => {
    expect(holdEase(0.1)).toBeLessThan(0.1);
    expect(holdEase(0.9)).toBeGreaterThan(0.9);
    expect(holdEase(0.5)).toBeCloseTo(0.5, 5);
  });
});

describe("poseAt interpolates between waypoints", () => {
  const wps: Waypoint[] = [
    { position: [0, 0, 10], look: [0, 0, 0] },
    { position: [10, 0, 10], look: [10, 0, 0] },
    { position: [10, 20, 10], look: [10, 20, 0] },
  ];
  it("returns a waypoint exactly at an integer index", () => {
    expect(poseAt(0, wps).position).toEqual([0, 0, 10]);
    expect(poseAt(2, wps).look).toEqual([10, 20, 0]);
  });
  it("is the midpoint halfway between two waypoints", () => {
    expect(poseAt(0.5, wps).position[0]).toBeCloseTo(5, 5);
    expect(poseAt(1.5, wps).position[1]).toBeCloseTo(10, 5);
  });
  it("clamps outside the list instead of extrapolating", () => {
    expect(poseAt(-3, wps).position).toEqual([0, 0, 10]);
    expect(poseAt(9, wps).position).toEqual([10, 20, 10]);
  });
  it("throws a clear error for no waypoints, never returns garbage", () => {
    expect(() => poseAt(0, [])).toThrow(/waypoint/i);
  });
});
