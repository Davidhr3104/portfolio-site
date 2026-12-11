import { describe, expect, it, vi } from "vitest";
import { PLANET_RADIUS } from "./planet-pose";
import { REST_POSE, buildKeyframes, poseAt, stepAt, type Anchors } from "./planet-keyframes";

// a typical home page: section starts/ends as page fractions (0 = top, 1 = bottom)
const anchors: Anchors = {
  top: { start: 0, end: 0.08 },
  projects: { start: 0.08, end: 0.4 },
  about: { start: 0.4, end: 0.48 },
  process: { start: 0.55, end: 0.68 },
  impact: { start: 0.68, end: 0.75 },
  contact: { start: 0.92, end: 1 },
};

describe("buildKeyframes", () => {
  it("orders keyframes by page position", () => {
    const { frames } = buildKeyframes(anchors);
    for (let i = 1; i < frames.length; i++) expect(frames[i].p).toBeGreaterThan(frames[i - 1].p);
  });

  it("starts at the top of the page and ends at the bottom", () => {
    const { frames } = buildKeyframes(anchors);
    expect(frames[0].p).toBe(0);
    expect(frames[frames.length - 1].p).toBe(1);
  });

  it("reports sections it could not find instead of hiding them", () => {
    const { missing } = buildKeyframes({ top: anchors.top, projects: anchors.projects });
    expect(missing).toContain("process");
    expect(missing).toContain("contact");
  });

  it("drops keyframes that would go backwards (sections out of order) and reports them", () => {
    const { frames, dropped } = buildKeyframes({ ...anchors, about: { start: 0.02, end: 0.03 } });
    expect(dropped.length).toBeGreaterThan(0);
    for (let i = 1; i < frames.length; i++) expect(frames[i].p).toBeGreaterThan(frames[i - 1].p);
  });
});

describe("poseAt: each section frames the planet differently", () => {
  const { frames } = buildKeyframes(anchors);
  const mid = (id: keyof Anchors) => (anchors[id]!.start + anchors[id]!.end) / 2;

  it("hero: planet centred", () => {
    expect(Math.abs(poseAt(0, frames).x)).toBeLessThan(0.5);
  });

  it("projects: planet off to the right, camera orbiting", () => {
    const pose = poseAt(mid("projects"), frames);
    expect(pose.x).toBeGreaterThan(6);
    expect(Math.abs(pose.orbit)).toBeGreaterThan(0.15);
  });

  it("how I work: planet on the left, and its light sweeps from night to day across the section", () => {
    const start = poseAt(anchors.process!.start, frames);
    const end = poseAt(anchors.process!.end, frames);
    expect(start.x).toBeLessThan(-6);
    expect(end.light).toBeGreaterThan(start.light + 0.6);
  });

  it("contact: planet rising from the bottom, big", () => {
    const pose = poseAt(mid("contact"), frames);
    expect(pose.y).toBeLessThan(-8);
    expect(pose.scale).toBeGreaterThan(1.8);
  });

  it("space shifts from cold at the top to warm at Contact, never backwards", () => {
    expect(poseAt(0, frames).mood).toBeLessThan(0.1);
    expect(poseAt(mid("process"), frames).mood).toBeGreaterThan(0.35);
    expect(poseAt(mid("process"), frames).mood).toBeLessThan(0.7);
    expect(poseAt(1, frames).mood).toBeGreaterThan(0.9);
    let prev = -1;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const m = poseAt(p, frames).mood;
      expect(m).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = m;
    }
  });

  it("moves continuously: no jumps between two nearby scroll positions", () => {
    for (let p = 0; p < 1; p += 0.002) {
      const a = poseAt(p, frames);
      const b = poseAt(p + 0.002, frames);
      expect(Math.abs(a.x - b.x)).toBeLessThan(1);
      expect(Math.abs(a.y - b.y)).toBeLessThan(1);
      expect(Math.abs(a.scale - b.scale)).toBeLessThan(0.1);
    }
  });

  it("never puts the camera inside the planet", () => {
    for (let p = 0; p <= 1.0001; p += 0.005) {
      const pose = poseAt(p, frames);
      const cam = { x: Math.sin(pose.orbit) * pose.cameraZ, z: Math.cos(pose.orbit) * pose.cameraZ };
      const dist = Math.hypot(cam.x - pose.x, -pose.y, cam.z);
      expect(dist).toBeGreaterThan(pose.scale * PLANET_RADIUS * 1.15);
    }
  });

  it("on small screens the planet never moves sideways and the camera never orbits", () => {
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const pose = poseAt(p, frames, { lateral: false });
      expect(pose.x).toBe(0);
      expect(pose.orbit).toBe(0);
    }
  });

  it("falls back to the resting pose, loudly, when there is nothing to interpolate", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(poseAt(0.5, [])).toEqual(REST_POSE);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("treats NaN progress as the top of the page", () => {
    expect(poseAt(Number.NaN, frames)).toEqual(poseAt(0, frames));
  });
});

describe("stepAt: scroll inside the pinned section picks the active step", () => {
  it("first step at the start, last step at the end", () => {
    expect(stepAt(0, 5).index).toBe(0);
    expect(stepAt(1, 5).index).toBe(4);
  });
  it("splits the section evenly", () => {
    expect(stepAt(0.5, 5).index).toBe(2);
    expect(stepAt(0.21, 5).index).toBe(1);
  });
  it("gives progress inside the current step and overall", () => {
    const s = stepAt(0.3, 5);
    expect(s.within).toBeCloseTo(0.5, 5);
    expect(s.overall).toBeCloseTo(0.3, 5);
  });
  it("clamps outside 0..1 and survives NaN", () => {
    expect(stepAt(-2, 5).index).toBe(0);
    expect(stepAt(9, 5).index).toBe(4);
    expect(stepAt(Number.NaN, 5).index).toBe(0);
  });
  it("refuses a step count below 1", () => {
    expect(() => stepAt(0.5, 0)).toThrow(/count/);
  });
});
