import { describe, expect, it } from "vitest";
import {
  DESK_COUNT,
  HUB,
  INTRO_STEPS,
  isNarrow,
  modeAt,
  placeAvatar,
  sectionHeight,
  stageCenter,
  stepIndex,
  type StageContext,
  WORK_COUNT,
  workAvatar,
  HELIX_DESK_SLUGS,
  celebrate,
  CELEBRATION_SECONDS,
} from "./helix-stage";

const ctx = (over: Partial<StageContext> = {}): StageContext => ({
  mode: "hero",
  step: 0,
  focus: 0,
  W: 1280,
  H: 800,
  t: 0,
  clock: 0,
  scrollY: 0,
  heroTop: 0,
  contactTop: 0,
  still: false,
  ...over,
});
const all = Array.from({ length: DESK_COUNT + 1 }, (_, i) => i);

describe("modeAt", () => {
  const H = 800;
  const none = { hero: null, intro: null, work: null, contact: null };
  const covering = { top: -100, bottom: 900 };

  it("picks the section that covers the middle of the screen", () => {
    expect(modeAt({ ...none, intro: covering }, H)).toBe("intro");
    expect(modeAt({ ...none, work: covering }, H)).toBe("work");
    expect(modeAt({ ...none, contact: covering }, H)).toBe("contact");
  });
  it("is hero while the hero still fills the middle, and rest below it", () => {
    expect(modeAt({ ...none, hero: { top: 0, bottom: 1200 } }, H)).toBe("hero");
    expect(modeAt({ ...none, hero: { top: -2000, bottom: -800 } }, H)).toBe("rest");
  });
  it("is rest when no section was found", () => {
    expect(modeAt(none, H)).toBe("rest");
  });
});

describe("stepIndex and sectionHeight", () => {
  it("advances one step per step height and stays inside the range", () => {
    expect(stepIndex(100, 400, INTRO_STEPS)).toBe(0);
    expect(stepIndex(-850, 400, INTRO_STEPS)).toBe(2);
    expect(stepIndex(-99999, 400, INTRO_STEPS)).toBe(INTRO_STEPS - 1);
  });
  it("returns the first step for a zero or missing height", () => {
    expect(stepIndex(-500, 0, 5)).toBe(0);
    expect(stepIndex(Number.NaN, 400, 5)).toBe(0);
  });
  it("leaves one screen of extra height so the pinned view can finish", () => {
    expect(sectionHeight("intro", 800)).toBe(800 * 0.5 * INTRO_STEPS + 800);
    expect(sectionHeight("work", 800)).toBe(800 * 0.6 * WORK_COUNT + 800);
  });
});

describe("celebrate", () => {
  it("gives each avatar its check one after another, then ends", () => {
    expect(celebrate(0, 0.2).check).toBe(true);
    expect(celebrate(9, 0.2).check).toBe(false);
    expect(all.every((i) => celebrate(i, 1.5).check)).toBe(true);
    expect(all.some((i) => celebrate(i, CELEBRATION_SECONDS).check)).toBe(false);
  });
  it("jumps upwards only, and lands when it ends", () => {
    for (const t of [0.1, 0.4, 1, 2.5]) expect(celebrate(2, t).jumpY).toBeLessThanOrEqual(0);
    expect(celebrate(2, CELEBRATION_SECONDS).jumpY).toBe(0);
    expect(celebrate(2, CELEBRATION_SECONDS).flip).toBe(0);
  });
});

describe("placeAvatar", () => {
  const modes = ["hero", "intro", "work", "rest", "contact"] as const;

  it("gives finite positions and positive sizes in every mode, step and width", () => {
    for (const mode of modes)
      for (let step = 0; step < INTRO_STEPS; step++)
        for (const W of [375, 1280])
          for (const i of all) {
            const p = placeAvatar(i, ctx({ mode, step, W, clock: 3.3, t: 1 }));
            for (const v of [p.px, p.py, p.z, p.s, p.lean, p.flip, p.jumpY]) expect(Number.isFinite(v)).toBe(true);
            expect(p.s).toBeGreaterThan(0);
            expect(p.invalid).toBe(false);
          }
  });
  it("says so when the screen size is unusable instead of guessing", () => {
    expect(placeAvatar(0, ctx({ W: 0 })).invalid).toBe(true);
    expect(placeAvatar(0, ctx({ H: Number.NaN })).invalid).toBe(true);
  });
  it("keeps the hero and contact text clear: desks stay at the sides", () => {
    for (const mode of ["hero", "contact"] as const)
      for (const [W, clear] of [[375, 0.45], [1280, 0.36]])
        for (let i = 0; i < DESK_COUNT; i++)
          for (const clock of [0, 2, 5]) {
            const p = placeAvatar(i, ctx({ mode, W, clock, t: clock }));
            expect(Math.abs(p.px - W / 2)).toBeGreaterThanOrEqual(W * clear);
          }
  });
  it("keeps every contact avatar above the footer", () => {
    for (const [W, H, floor] of [[1544, 990, 875], [1280, 720, 610], [375, 667, 500]])
      for (const i of all) {
        const p = placeAvatar(i, ctx({ mode: "contact", W, H, floor, still: true }));
        expect(p.py + p.s).toBeLessThanOrEqual(floor);
      }
  });
  it("does not stack avatars on the contact screen", () => {
    for (const W of [375, 1280]) {
      const all10 = all.map((i) => placeAvatar(i, ctx({ mode: "contact", W, still: true })));
      for (let i = 0; i < all10.length; i++)
        for (let j = i + 1; j < all10.length; j++)
          expect(Math.hypot(all10[i].px - all10[j].px, all10[i].py - all10[j].py)).toBeGreaterThan(all10[i].s);
    }
  });
  it("shows the focused desk larger than the others", () => {
    const focused = placeAvatar(workAvatar(3), ctx({ mode: "work", focus: 3 }));
    const other = placeAvatar(workAvatar(4), ctx({ mode: "work", focus: 3 }));
    expect(focused.s).toBeGreaterThan(other.s * 3);
  });
  it("puts the Hub in the centre of the stage when introducing Helix", () => {
    const hub = placeAvatar(HUB, ctx({ mode: "intro", step: 0 }));
    expect([hub.px, hub.py]).toEqual([stageCenter(1280, 800).x, stageCenter(1280, 800).y]);
  });
  it("uses a different formation for each intro step", () => {
    const shapes = Array.from({ length: INTRO_STEPS }, (_, step) =>
      all.map((i) => placeAvatar(i, ctx({ mode: "intro", step, clock: 1 }))).map((p) => `${Math.round(p.px)},${Math.round(p.py)}`).join(" "),
    );
    expect(new Set(shapes).size).toBe(INTRO_STEPS);
  });
  it("does not move with time when motion is reduced", () => {
    for (let step = 0; step < INTRO_STEPS; step++)
      for (const i of all) {
        const a = placeAvatar(i, ctx({ mode: "intro", step, still: true, clock: 0 }));
        const b = placeAvatar(i, ctx({ mode: "intro", step, still: true, clock: 9 }));
        expect(a).toEqual(b);
      }
  });
  it("keeps the intro formations above the text on short phones", () => {
    for (let step = 0; step < INTRO_STEPS; step++)
      for (const i of all)
        for (const clock of [0, 1, 3]) {
          const p = placeAvatar(i, ctx({ mode: "intro", step, W: 375, H: 667, clock, t: clock }));
          expect(p.py + p.s * 0.6).toBeLessThanOrEqual(320);
        }
  });
  it("puts the avatar of the card on show forward, the Hub on the last one", () => {
    expect(workAvatar(0)).toBe(HELIX_DESK_SLUGS.indexOf("helix-for-leads"));
    expect(workAvatar(1)).toBe(HELIX_DESK_SLUGS.indexOf("helix-for-inbox"));
    expect(workAvatar(WORK_COUNT - 1)).toBe(HUB);
    const hub = placeAvatar(HUB, ctx({ mode: "work", focus: WORK_COUNT - 1 }));
    const desk = placeAvatar(0, ctx({ mode: "work", focus: WORK_COUNT - 1 }));
    expect(hub.s).toBeGreaterThan(desk.s * 2);
  });
  it("switches to the narrow layout below the desktop breakpoint", () => {
    expect(isNarrow(1023)).toBe(true);
    expect(isNarrow(1024)).toBe(false);
  });
});
