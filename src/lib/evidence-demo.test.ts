import { describe, expect, it } from "vitest";
import { CLAIMS, DOCUMENT_LINES, claimStatus } from "./evidence-demo";

describe("claimStatus is deterministic: a person is asked only when the evidence is weak or in conflict", () => {
  it("verified when confident, cited and uncontested", () => {
    expect(claimStatus({ confidence: 97, line: 1, conflicting: false })).toBe("verified");
  });
  it("needs review below the confidence bar", () => {
    expect(claimStatus({ confidence: 80, line: 1, conflicting: false })).toBe("review");
  });
  it("unverified when the evidence conflicts, however confident the number looks", () => {
    expect(claimStatus({ confidence: 99, line: 1, conflicting: true })).toBe("unverified");
  });
  it("unverified when there is no cited line at all: never invent a source", () => {
    expect(claimStatus({ confidence: 99, line: null, conflicting: false })).toBe("unverified");
  });
});

describe("the illustrative data hangs together", () => {
  it("every cited line exists in the document", () => {
    for (const c of CLAIMS) if (c.line !== null) expect(DOCUMENT_LINES[c.line]).toBeDefined();
  });
  it("shows all three outcomes, so the demo teaches the whole idea", () => {
    expect(new Set(CLAIMS.map(claimStatus))).toEqual(new Set(["verified", "review", "unverified"]));
  });
  it("every claim and line is written in both languages", () => {
    for (const c of CLAIMS) {
      expect(c.label.en && c.label.es && c.value.en && c.value.es).toBeTruthy();
    }
    for (const l of DOCUMENT_LINES) expect(l.en && l.es).toBeTruthy();
  });
});
