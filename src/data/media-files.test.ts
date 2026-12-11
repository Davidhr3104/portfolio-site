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

describe("the Inbox case has only its V2 walkthrough", () => {
  it("lists only the V2 video", () => {
    const inbox = projects.find((p) => p.slug === "helix-for-inbox");
    const vids = (inbox?.gallery ?? []).filter((g) => g.type === "video").map((g) => g.src);
    expect(vids).toEqual(["helix-for-inbox-v2.mp4"]);
  });
});

describe("Marketing, Commerce and Real Estate each have their V2/V3 walkthrough", () => {
  const vids = (slug: string) => (projects.find((p) => p.slug === slug)?.gallery ?? []).filter((g) => g.type === "video").map((g) => g.src);
  it("lists only the new videos", () => {
    expect(vids("helix-for-marketing")).toEqual(["helix-for-marketing-v2.mp4"]);
    expect(vids("helix-for-commerce")).toEqual(["helix-for-commerce-v2.mp4"]);
    expect(vids("helix-for-real-estate")).toEqual(["helix-for-real-estate-v3.mp4"]);
  });
});

describe("no replaced video is left behind", () => {
  it("the old files are gone from public/projects", () => {
    for (const f of ["helix-for-inbox.mp4", "helix-for-marketing.mp4", "helix-for-commerce.mp4", "helix-for-leads.mp4"]) expect(onDisk(f)).toBe(false);
  });
});

describe("n8n cases use their designed cover, with the real canvas screenshot kept in the gallery", () => {
  const want: Record<string, string> = {
    "n8n-lead-intake": "n8n-lead-intake-cover.webp",
    "n8n-weekly-report": "n8n-weekly-report-cover.webp",
    "n8n-lead-revival": "n8n-lead-revival-cover.webp",
    "n8n-error-handler": "n8n-error-handler-cover.webp",
  };
  it("each case's cover is the designed card", () => {
    for (const [slug, cover] of Object.entries(want)) expect(projects.find((p) => p.slug === slug)?.image).toBe(cover);
  });
  it("the first gallery slot is the real n8n canvas screenshot", () => {
    for (const slug of Object.keys(want)) {
      const first = projects.find((p) => p.slug === slug)?.gallery?.[0];
      expect(first?.type).toBe("image");
      expect(first?.src).toMatch(/^n8n-(lead-intake|weekly-report|lead-revival|error-handler)\.png$/);
    }
  });
});

describe("Helix for Social has its V3 walkthrough", () => {
  it("lists the video after the screenshot", () => {
    const social = projects.find((p) => p.slug === "helix-for-social-media");
    expect((social?.gallery ?? []).filter((g) => g.type === "video").map((g) => g.src)).toEqual(["helix-for-social-v3.mp4"]);
  });
});

describe("the SMS qualifier and the Support Reply Agent are in the n8n group", () => {
  const find = (slug: string) => projects.find((p) => p.slug === slug);
  it("both exist with their designed cover and a gallery of real captures", () => {
    expect(find("n8n-sms-qualifier")?.image).toBe("n8n-sms-qualifier-cover.webp");
    expect(find("n8n-support-reply")?.image).toBe("n8n-support-reply-cover.webp");
    for (const slug of ["n8n-sms-qualifier", "n8n-support-reply"]) {
      expect(find(slug)?.tool).toBe("n8n");
      expect((find(slug)?.gallery ?? []).length).toBeGreaterThanOrEqual(4);
    }
  });
  it("their results say what was verified and what was not", () => {
    for (const slug of ["n8n-sms-qualifier", "n8n-support-reply"]) {
      const result = find(slug)!.caseStudy.result;
      expect(result.en).toMatch(/verified/i);
      expect(result.en).toMatch(/not (yet )?(been )?(run|verified|used|tested)|not verified/i);
      expect(result.es.length).toBeGreaterThan(40);
    }
  });
  it("automation indices run A1..An without gaps or repeats", () => {
    const idx = projects.filter((p) => p.tool).map((p) => p.index);
    expect(idx).toEqual(idx.map((_, i) => `A${i + 1}`));
  });
});
