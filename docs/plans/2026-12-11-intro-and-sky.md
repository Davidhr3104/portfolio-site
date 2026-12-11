# Plan: opening, cursor response, title reveals and a midnight-to-sunset sky (2026-12-11)

Asked by David: the 3 recommended effects ("sip"), plus "para el fondo que vaya cambiando de color
por ejemplo azul media noche a un color tipo atardecer". Builds on the uncommitted planet work
(`2026-12-10-planet-background.md`, `2026-12-11-scroll-interactivity.md`, `2026-12-11-planet-depth.md`).

## 1. Sky journey: midnight blue → sunset

The colour per section already exists (`mood` 0..1), but it is subtle. It becomes a clear journey down the page:

| mood | Where | Sky |
|---|---|---|
| 0 | Hero | midnight blue: deep navy with the faint milky way |
| 0.35 | Projects → About | indigo |
| 0.6 | How I work | violet / dusk |
| 0.8 | Impact → FAQ | magenta-rose dusk, warm band low on the horizon |
| 1 | Contact | sunset: amber-orange horizon glow from the bottom, rose above it, darker navy at the very top |

- **Pure palette (tested):** `skyPalette(mood)` in `lib/world/sky-palette.ts` returns the top, middle and horizon colours. The nebula shader receives them as uniforms. Tests check:
  - it is continuous;
  - midnight at 0 is blue-dominant;
  - sunset at 1 is red/orange-dominant at the horizon;
  - **readability:** the brightest sky colour stays under a luminance cap, so white text keeps strong contrast. The cap is checked against WCAG contrast with `#ffffff` ≥ 7:1.
- **The planet joins in:** the atmosphere rim and the ring warm up with the mood (blue → orange). The sunset light on the planet matches the sky.
- **Mobile:** same colours, using the lite shader.

## 2. Opening: placeholder + entrance

Problem measured in this session: the 3D planet appears 4–8 s after the page loads, and until then the background is empty.

- **Instant placeholder:** a planet silhouette in CSS, rendered on the server. It has:
  - a dark disc with a blue/orange rim gradient;
  - a soft halo;
  - the same size and position as the 3D planet at the top of the page.

  When the 3D scene has drawn its first frame, it fades out over 600 ms. The scene signals that with `onReady`; there is no guessing by timer.
- **When it does not apply:** in fallback mode (no WebGL or "reduce motion") the placeholder stays as the static background, together with the CSS aurora.
- **Entrance (once per page load):** for 1.4 s the camera starts farther back and glides in to its rest pose, and the atmosphere fades in.
  - Pure `introProgress(elapsed)` with easing, with tests.
  - Skipped with "reduce motion", or if the user has already scrolled.
- **Headline:** the hero title appears line by line: mask, 80 ms apart, opacity + 12px rise. Without JavaScript it is visible from the start.

## 3. Magnetic buttons + cursor glow (mouse only)

- **Buttons:** "See the work" (hero) and "Schedule" (nav) move toward the cursor when it comes within ~80px.
  - Maximum movement 6px; they spring back when the cursor leaves.
  - Pure `magnetPull(dx, dy, radius, max)`, with tests.
  - Marked with `data-magnetic`, so no component logic changes.
- **Cursor glow:** a very faint radial light (~380px) follows the cursor over the background.
  - It sits behind the content and never on top of the text.
  - It uses CSS variables updated in the existing `ScrollMotion` loop, so React does not re-render.
- **Off** on touch devices and with "reduce motion".

## 4. Section titles reveal

- **Which titles:** the h2 of Projects, About, Tools, Impact and FAQ.
- **The effect:** each one rises from behind a mask (clip) the first time it enters the screen. It lasts 700 ms and does not repeat.
- **How:** an attribute `data-reveal-title` plus the existing `IntersectionObserver` pattern. Only titles still below the screen are hidden first, so nothing on screen ever blinks out.
- **Without JavaScript and with "reduce motion":** the titles are simply visible.

## Verification

- vitest, `tsc`, lint (no new errors), `npm run build`, UTF-8 check.
- **In the browser:**
  - 1280×800: the opening, the placeholder → 3D swap, sky colour at each section, magnetic buttons, title reveals.
  - Mobile 375px.
  - Reduce motion: placeholder static, no entrance, titles visible.
  - Console clean.
- **Performance:** fps check on this machine, stated as such.

## Assumptions (confidence: medium)

- **Sunset level:** "atardecer" means a clear warm sunset at Contact, not just a tint. Colours get tuned by eye with you.
- **Text contrast:** it is protected by the luminance cap and the existing veil. If a section looks too warm behind its text, we lower that section's mood.
- **No commit** until you approve.
