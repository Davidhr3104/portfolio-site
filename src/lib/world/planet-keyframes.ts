/**
 * Camera choreography for the planet: each home-page section frames it differently
 * (docs/plans/2026-12-11-scroll-interactivity.md, task 1). Pure and deterministic; the DOM
 * measuring lives in components/world/useSectionAnchors.
 */

export type Pose = {
  /** Planet centre, world units. */
  x: number;
  y: number;
  scale: number;
  /** Camera distance from the origin. */
  cameraZ: number;
  /** Camera angle around the vertical axis (radians). */
  orbit: number;
  /** 0 = lit from behind-left (night), 1 = lit from the right (day). */
  light: number;
  /** Colour of space: 0 = cold blue (top), 0.5 = violet, 1 = warm (Contact). */
  mood: number;
};

export type SectionId = "top" | "projects" | "about" | "process" | "impact" | "contact";
/** Where each section starts and ends, as a fraction of the scrollable page (0 top … 1 bottom). */
export type Anchors = Partial<Record<SectionId, { start: number; end: number }>>;
export type Keyframe = { p: number; pose: Pose };

export const REST_POSE: Pose = { x: 0, y: -1.5, scale: 1, cameraZ: 24, orbit: 0, light: 0.85, mood: 0 };

type Spec = { id: SectionId; at: "start" | "end"; pose: Pose };

/** The framing of each section. Numbers are tuned by eye in the browser. */
const SPECS: Spec[] = [
  { id: "top", at: "start", pose: REST_POSE },
  { id: "projects", at: "start", pose: { x: 12, y: 0.5, scale: 0.85, cameraZ: 26, orbit: 0.42, light: 0.9, mood: 0.2 } },
  { id: "projects", at: "end", pose: { x: 13, y: -1.5, scale: 0.85, cameraZ: 26, orbit: 0.3, light: 0.85, mood: 0.3 } },
  { id: "about", at: "start", pose: { x: 0, y: 2, scale: 0.6, cameraZ: 30, orbit: 0, light: 0.6, mood: 0.45 } },
  { id: "process", at: "start", pose: { x: -10, y: 0, scale: 1.25, cameraZ: 23, orbit: -0.2, light: 0.05, mood: 0.5 } },
  { id: "process", at: "end", pose: { x: -10, y: 0, scale: 1.25, cameraZ: 23, orbit: -0.2, light: 1, mood: 0.62 } },
  { id: "impact", at: "start", pose: { x: 8, y: -13, scale: 1.8, cameraZ: 19, orbit: 0.15, light: 0.85, mood: 0.75 } },
  { id: "contact", at: "start", pose: { x: 0, y: -14.5, scale: 2.2, cameraZ: 18, orbit: 0, light: 1, mood: 0.95 } },
];
const END_POSE: Pose = { x: 0, y: -12, scale: 2.2, cameraZ: 18, orbit: 0, light: 1, mood: 1 };

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function buildKeyframes(anchors: Anchors) {
  const frames: Keyframe[] = [];
  const missing: SectionId[] = [];
  const dropped: Spec[] = [];
  for (const spec of SPECS) {
    const a = anchors[spec.id];
    if (!a) {
      if (!missing.includes(spec.id)) missing.push(spec.id);
      continue;
    }
    // the hero always owns the very top, whatever the measurement says
    const p = spec.id === "top" ? 0 : clamp01(a[spec.at]);
    const last = frames[frames.length - 1];
    if (last && p <= last.p) {
      dropped.push(spec);
      continue;
    }
    frames.push({ p, pose: spec.pose });
  }
  if (frames.length === 0 || frames[0].p > 0) frames.unshift({ p: 0, pose: REST_POSE });
  if (frames[frames.length - 1].p < 1) frames.push({ p: 1, pose: END_POSE });
  return { frames, missing, dropped };
}

export function poseAt(progress: number, frames: Keyframe[], opts: { lateral?: boolean } = {}): Pose {
  if (frames.length === 0) {
    console.warn("[planet] no keyframes to interpolate; showing the resting pose");
    return REST_POSE;
  }
  const p = clamp01(progress);
  let i = 0;
  while (i < frames.length - 1 && frames[i + 1].p <= p) i++;
  const a = frames[i];
  const b = frames[Math.min(i + 1, frames.length - 1)];
  const t = b.p > a.p ? ease((p - a.p) / (b.p - a.p)) : 0;
  const pose: Pose = {
    x: lerp(a.pose.x, b.pose.x, t),
    y: lerp(a.pose.y, b.pose.y, t),
    scale: lerp(a.pose.scale, b.pose.scale, t),
    cameraZ: lerp(a.pose.cameraZ, b.pose.cameraZ, t),
    orbit: lerp(a.pose.orbit, b.pose.orbit, t),
    light: lerp(a.pose.light, b.pose.light, t),
    mood: lerp(a.pose.mood, b.pose.mood, t),
  };
  if (opts.lateral === false) {
    pose.x = 0;
    pose.orbit = 0;
  }
  return pose;
}

/** Scroll fraction inside a pinned section → which of `count` steps is active. */
export function stepAt(fraction: number, count: number) {
  if (!(count >= 1)) throw new Error(`stepAt needs a step count of at least 1, got ${count}`);
  const f = clamp01(fraction);
  const scaled = f * count;
  const index = Math.min(count - 1, Math.floor(scaled));
  return { index, within: f >= 1 ? 1 : scaled - index, overall: f };
}
