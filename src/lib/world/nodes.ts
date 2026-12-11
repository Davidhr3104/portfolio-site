import type { Vec3, Waypoint } from "./scroll-path";

export type WorldNode = { stop: number; position: Vec3; size: number; tone: 0 | 1 | 2 };

const MAX_LINK = 10;
const LINKS_PER_NODE = 2;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tone weights from the reference art: mostly blue (55%), some violet (30%), a few orange sparks (15%). */
export function pickTone(r: number): 0 | 1 | 2 {
  if (r < 0.55) return 0;
  if (r < 0.85) return 1;
  return 2;
}

const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * The agent network: a cluster of nodes at every camera stop, alternating sides so
 * the centre of the screen stays clear for the page's text. Seeded, so it is the
 * same on every render.
 */
export function buildNodes(waypoints: Waypoint[], perStop: number, seed: number) {
  if (waypoints.length === 0) throw new Error("buildNodes needs at least one waypoint");
  if (perStop < 1) throw new Error("buildNodes needs perStop >= 1");
  const rand = mulberry32(seed);
  const nodes: WorldNode[] = [];

  waypoints.forEach((w, stop) => {
    const side = stop % 2 === 0 ? 1 : -1;
    const base: Vec3 = [
      w.position[0] + (w.look[0] - w.position[0]) * 0.55,
      w.position[1] + (w.look[1] - w.position[1]) * 0.55,
      w.position[2] + (w.look[2] - w.position[2]) * 0.55,
    ];
    for (let i = 0; i < perStop; i++) {
      const s = rand() < 0.2 ? -side : side;
      nodes.push({
        stop,
        position: [s * (8 + rand() * 9), base[1] + (rand() - 0.5) * 12, base[2] + (rand() - 0.5) * 16],
        size: 0.18 + rand() * 0.34,
        tone: pickTone(rand()),
      });
    }
  });

  const links: [number, number][] = [];
  const seen = new Set<string>();
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => ({ j, d: dist(n.position, m.position) }))
      .filter(({ j, d }) => j !== i && nodes[j].stop === n.stop && d <= MAX_LINK)
      .sort((a, b) => a.d - b.d)
      .slice(0, LINKS_PER_NODE);
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      links.push([i, j]);
    }
  });

  return { nodes, links };
}
