import { describe, expect, it } from "vitest";
import { projects } from "./projects";
import { HELIX_WORK_SLUGS } from "../lib/world/helix-stage";

describe("the Helix desks shown one at a time", () => {
  const desks = HELIX_WORK_SLUGS.map((slug) => projects.find((p) => p.slug === slug));

  it("shows Leads, then Inbox, then the other desks, and the Hub last", () => {
    expect(HELIX_WORK_SLUGS.slice(0, 2)).toEqual(["helix-for-leads", "helix-for-inbox"]);
    expect(HELIX_WORK_SLUGS.at(-1)).toBe("helix-hub");
    expect(new Set(HELIX_WORK_SLUGS).size).toBe(10);
  });
  it("every slug is a real project", () => {
    expect(desks.every(Boolean)).toBe(true);
  });
  it("each says what Helix does, in English and Spanish", () => {
    const missing = desks.filter((p) => !p?.does?.en || !p?.does?.es).map((p) => p?.slug);
    expect(missing).toEqual([]);
  });
});
