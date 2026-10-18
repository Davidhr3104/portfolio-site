import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "./projects";

const onDisk = (name: string) => fs.existsSync(path.join(process.cwd(), "public", "projects", name));

describe("every media file the portfolio references exists", () => {
  it("each project has its cover image", () => {
    const missing = projects.filter((p) => !onDisk(p.image)).map((p) => p.image);
    expect(missing).toEqual([]);
  });
  it("each gallery item (images and videos) exists", () => {
    const missing = projects.flatMap((p) => (p.gallery ?? []).filter((g) => !onDisk(g.src)).map((g) => g.src));
    expect(missing).toEqual([]);
  });
  it("the Helix presentation video and its poster exist", () => {
    expect(onDisk("helix-launch.mp4")).toBe(true);
    expect(onDisk("helix-launch-poster.jpg")).toBe(true);
  });
  it("the Leads walkthrough is the new V2 video, not the old one", () => {
    const leads = projects.find((p) => p.slug === "helix-for-leads");
    expect(leads?.gallery?.map((g) => g.src)).toContain("helix-for-leads-v2.mp4");
    expect(leads?.gallery?.map((g) => g.src)).not.toContain("helix-for-leads.mp4");
  });
});
