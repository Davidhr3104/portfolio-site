import type { Waypoint } from "./scroll-path";

/** Page sections in document order. The camera has one stop per id. */
export const SECTION_IDS = ["top", "projects", "about", "tools", "process", "impact", "reviews", "faq", "contact"] as const;

/** Flight path through the aurora, one waypoint per section, travelling down -z. */
export const WAYPOINTS: Waypoint[] = [
  { position: [0, 2, 40], look: [0, 3, 0] },
  { position: [-6, 1, 14], look: [4, 1, -6] },
  { position: [6, 4, -12], look: [-2, 3, -34] },
  { position: [-4, 0, -36], look: [6, 1, -58] },
  { position: [5, 3, -60], look: [-4, 2, -82] },
  { position: [-5, 6, -84], look: [0, 8, -106] },
  { position: [4, 1, -108], look: [-3, 2, -130] },
  { position: [-3, 3, -132], look: [3, 3, -154] },
  { position: [0, 2, -156], look: [0, 4, -190] },
];

export const WORLD_SEED = 20261010;

/** Aurora palette, matching the site tokens: accent, violet, gold. */
export const TONES = ["#6b97ff", "#a78bfa", "#ff9d5c"] as const;
