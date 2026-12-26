/**
 * Where each Helix avatar goes, as pure math: the scroll position picks a mode, the mode picks a
 * formation. Coordinates are screen pixels (px, py from the top left) plus a depth z.
 * The DOM sections and the 3D scene both use these, so they always agree on the step shown.
 */

/** The desk projects, in the order of their avatars. */
export const HELIX_DESK_SLUGS = [
  "helix-for-leads",
  "helix-for-marketing",
  "helix-for-legal",
  "helix-for-inbox",
  "helix-for-commerce",
  "helix-for-real-estate",
  "helix-for-social-media",
  "helix-for-data",
  "helix-for-video",
];
export const DESK_COUNT = HELIX_DESK_SLUGS.length;
/** The Hub is the avatar after the nine desks. */
export const HUB = DESK_COUNT;
export const INTRO_STEPS = 5;
/** The cards shown one at a time, in this order: Leads and Inbox lead, the Hub closes. */
export const HELIX_WORK_SLUGS = [
  "helix-for-leads",
  "helix-for-inbox",
  ...HELIX_DESK_SLUGS.filter((s) => s !== "helix-for-leads" && s !== "helix-for-inbox"),
  "helix-hub",
];
export const WORK_COUNT = HELIX_WORK_SLUGS.length;
/** Which avatar steps forward for a card. */
export const workAvatar = (card: number) => {
  const desk = HELIX_DESK_SLUGS.indexOf(HELIX_WORK_SLUGS[card]);
  return desk < 0 ? HUB : desk;
};
/** Below this width the stage sits above the text (matches Tailwind's lg). */
export const NARROW_WIDTH = 1024;

export type Mode = "hero" | "intro" | "work" | "rest" | "contact";
export type Rect = { top: number; bottom: number } | null;

export type StageContext = {
  mode: Mode;
  /** Intro step, 0 to INTRO_STEPS - 1. */
  step: number;
  /** Card on show, 0 to WORK_COUNT - 1. */
  focus: number;
  W: number;
  H: number;
  /** Slow orbit angle. */
  t: number;
  /** Seconds since the scene started. */
  clock: number;
  scrollY: number;
  /** Top of the hero and contact blocks relative to the screen. */
  heroTop: number;
  contactTop: number;
  /** Where the page footer starts on screen; absent or below the screen means nothing is in the way. */
  floor?: number;
  still: boolean;
};

export type Placement = {
  px: number;
  py: number;
  z: number;
  s: number;
  lean: number;
  flip: number;
  jumpY: number;
  smile: boolean;
  label: boolean;
  /** True when the input could not be used and this is the resting pose. */
  invalid: boolean;
};

export const isNarrow = (W: number) => W < NARROW_WIDTH;

/** A short phone: the stage has to shrink so the text and its buttons still fit under it. */
export const isShort = (W: number, H: number) => isNarrow(W) && H < 760;

export const stageCenter = (W: number, H: number) =>
  isNarrow(W) ? { x: W / 2, y: isShort(W, H) ? 178 : 215 } : { x: W * 0.69, y: H * 0.51 };

const STEP_SCREENS = { intro: 0.5, work: 0.6 } as const;
const STEP_COUNT = { intro: INTRO_STEPS, work: WORK_COUNT } as const;

export const stepHeight = (section: keyof typeof STEP_SCREENS, H: number) => H * STEP_SCREENS[section];
/** One screen on top of the steps, so the pinned view is still there for the last one. */
export const sectionHeight = (section: keyof typeof STEP_SCREENS, H: number) =>
  stepHeight(section, H) * STEP_COUNT[section] + H;

export function stepIndex(sectionTop: number, height: number, count: number) {
  const i = Math.floor(-sectionTop / height);
  if (!(height > 0) || !Number.isFinite(i)) return 0;
  return Math.max(0, Math.min(count - 1, i));
}

export function modeAt(rects: { hero: Rect; intro: Rect; work: Rect; contact: Rect }, H: number): Mode {
  const covers = (r: Rect) => r !== null && r.top < H * 0.45 && r.bottom > H * 0.55;
  if (covers(rects.intro)) return "intro";
  if (covers(rects.work)) return "work";
  if (covers(rects.contact)) return "contact";
  if (rects.hero && rects.hero.bottom > H * 0.55) return "hero";
  return "rest";
}

/** Target for one avatar (0 to 8 are the desks, HUB is the Hub) in the current scroll state. */
export function placeAvatar(i: number, c: StageContext): Placement {
  const p: Placement = { px: 0, py: 0, z: 0, s: 40, lean: 0, flip: 0, jumpY: 0, smile: false, label: false, invalid: false };
  if (!(c.W > 0) || !(c.H > 0)) return { ...p, invalid: true };

  const { W, H, still } = c;
  const clock = still ? 0 : c.clock;
  const t = still ? 0 : c.t;
  const narrow = isNarrow(W);
  const short = isShort(W, H);
  const isHub = i === HUB;
  const center = stageCenter(W, H);
  const turn = still ? 0 : c.scrollY * 0.0016;
  const angle = t + turn + (i / DESK_COUNT) * Math.PI * 2 - Math.PI / 2 + Math.PI / DESK_COUNT;
  const rx = narrow ? W * 0.39 : Math.min(W * 0.24, 330);
  const ry = short ? 90 : narrow ? 135 : Math.min(H * 0.37, 310);
  const big = short ? 46 : narrow ? 58 : 118;
  const small = narrow ? 26 : 46;

  if (c.mode === "hero") {
    if (isHub) return { ...p, px: W / 2, py: c.heroTop + (narrow ? 112 : 140), z: 30, s: narrow ? 28 : 48, label: true };
    // two floating columns beside the headline, so nothing sits behind the text
    const left = i < 5;
    return { ...p, ...side(left ? -1 : 1, left ? i : i - 5, c, left ? 5 : 4), s: narrow ? 14 : 62, label: !narrow };
  }

  if (c.mode === "intro") {
    p.label = !narrow;
    if (c.step === 0) {
      // Meet: a slow carousel around the Hub.
      if (isHub) return { ...p, ...at(center.x, center.y, 40), s: big * (1 + Math.sin(clock * 2.4) * 0.03) };
      return { ...p, ...at(center.x + Math.cos(angle) * rx, center.y + Math.sin(angle) * ry * 0.55, Math.sin(angle) * 330), s: small };
    }
    if (c.step === 1) {
      // Extract: the desks lean in and feed the Hub.
      const g = (i / DESK_COUNT) * Math.PI * 2 - Math.PI / 2;
      const pull = still ? 0 : Math.max(0, Math.sin(clock * 2.2 + i * 0.7)) * 0.16;
      if (isHub) return { ...p, ...at(center.x, center.y, 40), s: big * (1.05 + Math.abs(Math.sin(clock * 5)) * 0.07), flip: clock * 1.6, smile: true };
      return {
        ...p,
        ...at(center.x + Math.cos(g) * rx * (1 - pull), center.y + Math.sin(g) * ry * (1 - pull), 0),
        s: small * 1.08,
        lean: -Math.cos(g) * 0.3,
      };
    }
    if (c.step === 2) {
      // Check: line up to be scanned.
      const gx = narrow ? 92 : 150;
      const gy = short ? 58 : narrow ? 74 : 128;
      if (isHub) return { ...p, ...at(center.x + Math.sin(clock * 1.57) * gx * 1.3, center.y - gy * 1.75, 0), s: narrow ? 30 : 64 };
      return { ...p, ...at(center.x + ((i % 3) - 1) * gx, center.y + (Math.floor(i / 3) - 0.6) * gy, 0), s: narrow ? 30 : 52 };
    }
    if (c.step === 3) {
      // Recommend: Leads presents the example leads, the other desks watch.
      p.label = false;
      if (isHub) return { ...p, ...at(center.x, short ? 84 : narrow ? 92 : H * 0.15, 0), s: narrow ? 26 : 66, lean: Math.sin(clock * 1.3) * 0.3 };
      if (i === 0)
        return {
          ...p,
          ...at(narrow ? 30 : center.x - 285, short ? 128 : narrow ? 164 : center.y - 110, 60),
          s: narrow ? 22 : 68,
          smile: true,
          jumpY: -Math.abs(Math.sin(clock * 2.4)) * 10,
        };
      return {
        ...p,
        ...at(center.x + (i - 4.5) * (narrow ? W / 9.4 : 62), short ? 298 : narrow ? 348 : center.y + 215, 0),
        s: narrow ? 14 : 24,
        lean: Math.sin(clock * 3 - i * 0.5) * 0.18,
      };
    }
    // You approve: a wave of jumps and flips.
    if (isHub) return { ...p, ...at(center.x, center.y, 60), s: big * 1.15, smile: true, jumpY: -Math.abs(Math.sin(clock * 3)) * 18 };
    const u = (i - 4) / 4;
    const wave = still ? 0 : Math.max(0, Math.sin(clock * 4 - i * 0.55));
    return {
      ...p,
      ...at(center.x + u * rx * 1.12, center.y + (short ? 70 : narrow ? 105 : 220) - u * u * (short ? 130 : narrow ? 210 : 440), 0),
      s: small * 1.1,
      smile: true,
      jumpY: -wave * (narrow ? 22 : 46),
      flip: wave * wave * Math.PI * 2,
    };
  }

  if (c.mode === "work") {
    if (i === workAvatar(c.focus)) return { ...p, ...at(narrow ? W / 2 : W * 0.19, short ? 122 : narrow ? 150 : H * 0.54, 60), s: short ? 30 : narrow ? 48 : Math.min(160, W * 0.12), smile: true };
    const slot = HELIX_WORK_SLUGS.indexOf(isHub ? "helix-hub" : HELIX_DESK_SLUGS[i]);
    return {
      ...p,
      ...at(W / 2 + (slot - 4.5) * Math.min(86, W / 10.6), (short ? 86 : narrow ? 92 : 104) + Math.sin(clock * 1.6 + i) * 4, -200),
      s: narrow ? 15 : 30,
    };
  }

  if (c.mode === "contact") {
    if (isHub) return { ...p, ...side(-1, 0, c), s: narrow ? 14 : 58, smile: true };
    return { ...p, ...side(i < 4 ? -1 : 1, i < 4 ? i + 1 : i - 4, c), s: narrow ? 12 : 40, smile: true };
  }

  // Rest: a wide, slow ring at the edges of the screen.
  const g = t * 1.3 + turn + (i / (DESK_COUNT + 1)) * Math.PI * 2;
  return { ...p, ...at(W / 2 + Math.cos(g) * W * 0.47, H / 2 + Math.sin(g) * H * 0.44, -600), s: narrow ? 30 : 52 };
}

const at = (px: number, py: number, z: number) => ({ px, py, z });

/** A spot in a column at the screen edge (-1 left, 1 right, 0 top right corner). */
function side(direction: -1 | 0 | 1, row: number, c: StageContext, rows = 5) {
  const drift = c.still ? 0 : Math.sin(c.clock * 0.8 + row * 1.7 + direction);
  const edge = isNarrow(c.W) ? 12 : 72;
  if (direction === 0) return at(c.W - edge, 110 + drift * 5, 0);
  const top = isNarrow(c.W) ? 110 : 140;
  const bulge = Math.sin((row / (rows - 1)) * Math.PI) * (isNarrow(c.W) ? 0 : 26);
  return at(c.W / 2 + direction * (c.W / 2 - edge + bulge * 0.6) + direction * drift * 2, top + (row / (rows - 1)) * (Math.min(c.H, c.floor ?? c.H) - top - 80) + drift * 8, 0);
}

/** How long the family celebrates a sent message. */
export const CELEBRATION_SECONDS = 4.5;

/** The party after a message is sent: avatar `i` gets its check and hops, one after another. */
export function celebrate(i: number, seconds: number) {
  const own = seconds - i * 0.09;
  if (!(own >= 0) || seconds >= CELEBRATION_SECONDS) return { check: false, jumpY: 0, flip: 0 };
  const hop = Math.abs(Math.sin(own * 4.2)) * Math.max(0, 1 - own / 2.6);
  const turn = Math.min(1, own / 0.8);
  return { check: true, jumpY: -hop * 34, flip: turn < 1 ? turn * turn * (3 - 2 * turn) * Math.PI * 2 : 0 };
}
