# Plan: depth for the planet background + a visible progress bar (2026-12-11)

Asked by David: "has esos 4 y mas una barra arriba similar a los ejemplos que te pase que vaya
avanzando cuando haces scroll". Builds on `2026-12-11-scroll-interactivity.md` (built, not committed).

## Found while planning (bug)

The top progress bar and the "How I work" progress line have never been visible.

- **Cause:** in Tailwind v4, `scale-x-0` and `scale-y-0` set the CSS `scale` property. That property multiplies with the inline `transform`, so the element always stays at 0.
- **Fix:** drop those classes and set the starting value inline instead.

## Tasks, in order

1. **Space colour per section.** The nebula gets a `uMood` uniform (0 = cold blue at the top, 0.5 = violet in the middle, 1 = warm at Contact), driven by the same keyframes as the planet.
   - Pure: add `mood` to `Pose` in `planet-keyframes.ts`, with tests.
2. **Cloud layer.** A second sphere at 1.025× the planet radius.
   - The clouds are soft fbm noise, semi-transparent. They rotate slower than the ground and are lit with the same `uLight`, so they also follow the night → day sweep.
   - No dots.
   - Lite mode uses fewer segments.
3. **Foreground moon.**
   - A small, dark, rocky sphere with a thin rim light.
   - It sits nearer the camera than the planet, so it moves at a different speed when scrolling and orbiting.
   - Its position comes from a pure function `moonPosition(progress)`, with tests. The tests keep it out of the centre of the screen, where the text sits.
   - Full mode only.
4. **Bloom.** A soft glow on the bright parts: the atmosphere rim, the lit ring, the sunrise at Contact.
   - It uses the postprocessing package that matches the installed three and fiber versions. It gets added only after checking that the versions match and that the package works in the production build.
   - Full mode only.
   - If bloom fails to initialise, the scene renders without it and logs a warning, so the failure is visible.
5. **Progress bar like the references.**
   - A 3px gradient (blue → violet → orange) across the very top.
   - It has a faint track and a small glow at its leading edge.
   - It follows the eased scroll.
   - The same fix applies to the "How I work" line.

## Verification

- vitest, `tsc`, lint (no new errors), `npm run build`.
- **In the browser:**
  - 1280×800: start of each section.
  - The bar at 0, 50 and 100%.
  - Mobile 375px (lite mode: no moon, no bloom).
  - Console clean.
- **Performance:** frame time measured in the browser with and without bloom. I will say that the result comes from this machine only.

## Assumptions (confidence: medium)

- "Esos 4" means bloom, clouds, moon and colour per section.
- "Similar a los ejemplos" means the thin gradient bar at the top of reference page 1, made a little more visible.
