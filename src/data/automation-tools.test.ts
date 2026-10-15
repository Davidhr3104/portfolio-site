import { describe, expect, it } from "vitest";
import { AUTOMATION_TOOLS, groupByTool } from "./automation-tools";
import { projects } from "./projects";

const p = (slug: string, tool?: "n8n" | "make" | "zapier") => ({ slug, tool });

describe("groupByTool builds the Automations section from real entries only", () => {
  it("keeps the tool order of AUTOMATION_TOOLS, not the order of the projects", () => {
    const groups = groupByTool([p("z1", "zapier"), p("n1", "n8n")]);
    expect(groups.map((g) => g.tool.id)).toEqual(["n8n", "zapier"]);
  });
  it("omits a tool with no entries instead of showing an empty column", () => {
    const groups = groupByTool([p("n1", "n8n")]);
    expect(groups.map((g) => g.tool.id)).toEqual(["n8n"]);
  });
  it("ignores projects that are not automations", () => {
    expect(groupByTool([p("helix-for-leads"), p("n1", "n8n")]).flatMap((g) => g.items.map((i) => i.slug))).toEqual(["n1"]);
  });
  it("keeps each tool's entries in their original order", () => {
    const groups = groupByTool([p("n1", "n8n"), p("n2", "n8n"), p("n3", "n8n")]);
    expect(groups[0].items.map((i) => i.slug)).toEqual(["n1", "n2", "n3"]);
  });
  it("returns nothing when there are no automations", () => {
    expect(groupByTool([p("a"), p("b")])).toEqual([]);
  });
});

describe("the tool definitions are complete", () => {
  it("every tool has a brand color and a blurb in both languages", () => {
    for (const t of AUTOMATION_TOOLS) {
      expect(t.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.blurb.en && t.blurb.es).toBeTruthy();
    }
  });
});

describe("the real portfolio data", () => {
  it("every project that names a tool uses a known one", () => {
    const known = new Set(AUTOMATION_TOOLS.map((t) => t.id));
    for (const proj of projects) if (proj.tool) expect(known.has(proj.tool)).toBe(true);
  });
  it("every automation case is written in both languages and states what was and was not verified", () => {
    for (const proj of projects.filter((x) => x.tool)) {
      for (const k of ["problem", "approach", "result"] as const) {
        expect(proj.caseStudy[k].en && proj.caseStudy[k].es).toBeTruthy();
      }
    }
    const n8n = projects.filter((x) => x.tool === "n8n");
    expect(n8n.length).toBeGreaterThan(0);
    for (const proj of n8n) expect(proj.caseStudy.result.en).toMatch(/verified/i);
  });
});
