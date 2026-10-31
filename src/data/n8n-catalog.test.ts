import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { n8n, findSystem, neighbors, fill, type Localized } from "./n8n-catalog";

const onDisk = (file: string) => fs.existsSync(path.join(process.cwd(), "public", "n8n", file));
const allLocalized = (): Localized[] => [
  ...Object.values(n8n.ui).flatMap((v) => (typeof v === "object" && v && "en" in v && typeof (v as Localized).en === "string" ? [v as Localized] : [])),
  ...n8n.ui.reliability,
  ...n8n.principles.flatMap((p) => [p.title, p.text]),
  ...n8n.systems.flatMap((s) => [s.problem, s.pitch, ...(s.footnote ? [s.footnote] : []), ...s.live, ...s.guards, ...s.flow.flatMap((f) => [f.title, f.text]), ...s.results.map((r) => r.label)]),
];

describe("n8n catalog data", () => {
  it("has ten systems with unique slugs, ordered by demand", () => {
    expect(n8n.systems).toHaveLength(10);
    expect(new Set(n8n.systems.map((s) => s.slug)).size).toBe(10);
    expect(n8n.systems.map((s) => s.slug)).toEqual(["crm-sync", "lead-revival", "sms-qualifier", "lead-intake", "invoice-processor", "client-onboarding", "sop-generator", "payment-reminders", "ai-support-ops", "appointment-reminders"]);
  });

  it("every image and designed cover the pages use exists in public/n8n", () => {
    const files = n8n.systems.flatMap((s) => [s.cover, ...s.images.map((i) => i.file)]);
    expect(files.filter((f) => !onDisk(f))).toEqual([]);
  });

  it("every localized string exists in English and Spanish, and Spanish is really translated", () => {
    for (const l of allLocalized()) {
      expect(l.en.trim().length).toBeGreaterThan(0);
      expect(l.es.trim().length).toBeGreaterThan(0);
      if (l.en.length > 40) expect(l.es).not.toBe(l.en);
    }
  });

  it("each flow has 4 or 5 steps and each step says who decides", () => {
    for (const s of n8n.systems) {
      expect(s.flow.length).toBeGreaterThanOrEqual(4);
      expect(s.flow.length).toBeLessThanOrEqual(5);
      for (const step of s.flow) {
        expect(step.kinds.length).toBeGreaterThan(0);
        for (const k of step.kinds) expect(["code", "ai", "person"]).toContain(k);
      }
    }
  });

  it("the counts add up: workflows per system + the global error handler = the headline number", () => {
    expect(n8n.systems.reduce((a, s) => a + s.workflows.length, 0) + 1).toBe(n8n.stats.workflows);
    expect(n8n.stats.systems).toBe(n8n.systems.length);
    expect(n8n.stats.unitTests).toBeGreaterThan(0);
  });

  it("stays honest: every system lists what is still to wire up, and has real results", () => {
    for (const s of n8n.systems) {
      expect(s.live.length).toBeGreaterThan(0);
      expect(s.results.length).toBeGreaterThan(0);
      for (const r of s.results) expect(r.value.trim()).not.toBe("");
    }
  });
});

describe("helpers", () => {
  it("findSystem and neighbors wrap around the list", () => {
    expect(findSystem("crm-sync")?.slug).toBe("crm-sync");
    expect(findSystem("nope")).toBeUndefined();
    expect(neighbors("crm-sync").prev.slug).toBe("appointment-reminders");
    expect(neighbors("appointment-reminders").next.slug).toBe("crm-sync");
  });
  it("fill replaces every placeholder", () => {
    expect(fill("{n} steps in {w}", { n: 5, w: "x" })).toBe("5 steps in x");
  });
});
