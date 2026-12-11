import { describe, expect, it } from "vitest";
import { SECTION_IDS, WAYPOINTS } from "./waypoints";

describe("the camera path and the page sections stay in step", () => {
  it("has exactly one waypoint per section", () => {
    expect(WAYPOINTS).toHaveLength(SECTION_IDS.length);
  });
  it("flies forward: every stop is further down the path than the one before", () => {
    for (let i = 1; i < WAYPOINTS.length; i++) {
      expect(WAYPOINTS[i].position[2]).toBeLessThan(WAYPOINTS[i - 1].position[2]);
    }
  });
  it("section ids are unique", () => {
    expect(new Set(SECTION_IDS).size).toBe(SECTION_IDS.length);
  });
  it("has no standalone automations section: those cases live inside Selected Work", () => {
    expect([...SECTION_IDS]).not.toContain("automations");
  });
});
