# Plan: make the scroll feel less flat (2026-12-11)

Starting point: the planet background from `2026-12-10-planet-background.md` (built, not committed).
Problem David pointed out: "le falta que sea más interactivo, se ve muy plano el scroll". Every
section behaves the same way: the planet just grows and the content slides over it.

Three changes, built in this order. Each one is shipped and checked before the next starts.

## 1. The planet plays a different role in each section (camera choreography)

Today `planetPose(progress)` is one straight line from top to bottom. It becomes a set of
**keyframes tied to the sections**, so each section gets its own framing:

| Section | Planet | Camera |
|---|---|---|
| Hero (`#top`) | centred behind the headline, as today | front |
| Projects (`#projects`) | moves to the right edge, smaller, half off screen | orbits ~25° around it |
| About / Tools | goes back to the centre, far away, dim | front |
| How I work (`#process`) | on the left, big; the text sits on the right | see section 2 |
| Impact / Reviews / FAQ | low and to the right, only the horizon shows | slight tilt |
| Contact (`#contact`) | rises from the bottom like a sunrise, warm rim | front |

- **Pure logic (tested):** `lib/world/planet-keyframes.ts`.
  - `poseAt(progress, anchors)` interpolates between keyframes with easing.
  - `anchors` are each section's position on the page, from 0 to 1.
  - Tests check that:
    - it is continuous, with no jumps;
    - the camera never goes inside the planet;
    - the anchors are ordered;
    - bad input falls back to the resting pose, and that fallback is visible in a log, never silent.
- **Measuring (DOM):** a small hook reads `offsetTop` of each section on load and on resize, and writes it into the scroll state the scene already reads.
- **Mobile:** the planet does not move sideways (there is no room). It only changes size and height.

## 2. "How I work" stays pinned while the steps advance

- **Pinned area:** on desktop (≥ md) the section gets ~5 viewport heights of scroll. The content is `sticky`, so it stays in place.
- **Driving the steps:** the scroll inside the section drives the active step (01 → 05).
  - A vertical progress line fills up next to the list.
  - The sparkle follows the active step, as it does today.
- **Pure logic (tested):** `stepAt(fraction, count)` turns the scroll inside the section into the active step plus progress within that step.
- **The planet joins in:** while this section is on screen, the light on the planet sweeps across it, from night to day. That uses `uLight` in `PlanetSystem`.
- **What is kept:**
  - Hover and keyboard focus still pick a step by hand.
  - Clicking a step scrolls to it.
- **No pinning on mobile or with "reduce motion":** the section stays as it is today.

## 3. Cards with depth

- **Staggered entrance:** the project cards come in one after another (opacity plus a rise of 16px, 60ms apart).
  - It uses `IntersectionObserver` per card, not `Reveal`, which fails on tall grids on mobile (there is a comment in `Projects.tsx` about that).
  - If JavaScript does not run, the cards are visible anyway.
- **Column parallax:** on lg only, each of the 3 columns moves at a slightly different speed (±20px across the section). The page gets layers.
- **3D tilt on hover:** each card leans up to 6° toward the cursor, with a spotlight that follows the mouse.
  - It uses CSS variables `--mx` and `--my`, so React does not re-render.
  - Only with a mouse (`pointer: fine`). Not on touch, and not with "reduce motion".
- **Pure logic (tested):** `tiltFromPointer(x, y, rect, max)` returns the angles and the spotlight position.

## Rules for all three

- **One animation loop:** the motion runs in the existing `ScrollMotion` loop. No new scroll listeners firing every frame.
- **Nothing is lost:** links, the case modal, the filters and the keyboard keep working.
- **Server render:** the page shows all content without JavaScript.
- **Fallback:** if WebGL fails, the planet falls back to the CSS aurora, as today. The DOM motions (sections 2 and 3) still work.

## Verification for each task

- vitest, `tsc`, lint (no new errors), `npm run build`.
- **In the browser:** desktop at the start of each section, the pinned section across its 5 steps, mobile 375px, console clean, readability of the text over the planet.
- **Report:** what I checked and what I could not check (for example, smoothness on a weak machine).

## Assumptions (confidence: medium)

- **Section framings:** the table above is my proposal. You review it in the browser and we adjust numbers, not structure.
- **Pinned length:** ~5 viewport heights for "How I work" is a guess. If it feels long, 3–4.
- **Branch:** I stay on `feature/n8n-catalog` and make no commit until you approve.
