import { describe, expect, it } from "vitest";
import { pickTone, buildNodes } from "./nodes";
import type { Waypoint } from "./scroll-path";

const wps: Waypoint[] = [
  { position: [0, 0, 40], look: [0, 0, 0] },
  { position: [0, 0, 0], look: [0, 0, -40] },
  { position: [0, 0, -40], look: [0, 0, -80] },
];

describe("buildNodes lays out the agent network, one cluster per camera stop", () => {
  it("makes perStop nodes for every stop", () => {
    const { nodes } = buildNodes(wps, 10, 1);
    expect(nodes).toHaveLength(30);
    for (let s = 0; s < wps.length; s++) expect(nodes.filter((n) => n.stop === s)).toHaveLength(10);
  });

  it("is deterministic for a seed, so server and client agree and tests are stable", () => {
    expect(buildNodes(wps, 8, 7)).toEqual(buildNodes(wps, 8, 7));
    expect(buildNodes(wps, 8, 7).nodes[0].position).not.toEqual(buildNodes(wps, 8, 8).nodes[0].position);
  });

  it("keeps clusters on the sides of the camera path, so they never sit behind the page text", () => {
    const { nodes } = buildNodes(wps, 40, 3);
    for (const n of nodes) expect(Math.abs(n.position[0])).toBeGreaterThanOrEqual(8);
  });

  it("links only nodes of the same stop, within range, with no duplicates or self links", () => {
    const { nodes, links } = buildNodes(wps, 12, 5);
    const seen = new Set<string>();
    for (const [a, b] of links) {
      expect(a).not.toBe(b);
      expect(nodes[a].stop).toBe(nodes[b].stop);
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      const d = Math.hypot(...nodes[a].position.map((v, i) => v - nodes[b].position[i]));
      expect(d).toBeLessThanOrEqual(10);
    }
    expect(links.length).toBeGreaterThan(0);
  });

  it("rejects nonsense input loudly instead of returning an empty world", () => {
    expect(() => buildNodes([], 5, 1)).toThrow(/waypoint/i);
    expect(() => buildNodes(wps, 0, 1)).toThrow(/perStop/i);
  });
});

describe("node tones follow the reference: mostly blue, some violet, a few orange sparks", () => {
  it("pickTone maps the random draw to weighted tones", () => {
    expect(pickTone(0)).toBe(0);
    expect(pickTone(0.54)).toBe(0);
    expect(pickTone(0.6)).toBe(1);
    expect(pickTone(0.9)).toBe(2);
    expect(pickTone(0.999)).toBe(2);
  });
  it("orange stays a minority across a whole generated network", () => {
    const { nodes } = buildNodes(
      Array.from({ length: 9 }, (_, i) => ({ position: [0, 0, -i * 20] as [number, number, number], look: [0, 0, -i * 20 - 10] as [number, number, number] })),
      14,
      20261010,
    );
    const share = (t: number) => nodes.filter((n) => n.tone === t).length / nodes.length;
    expect(share(0)).toBeGreaterThan(0.4);
    expect(share(2)).toBeLessThan(0.25);
    expect(share(2)).toBeGreaterThan(0);
  });
});
