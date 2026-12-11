# 3D world for the portfolio — design

Approved by David on 2026-10-10 (local review first; nothing pushed or deployed).

## Goal
Replace the flat aurora backdrop with a real WebGL world the camera flies through as the page scrolls, inspired by scroll-driven landing pages but built in code (Three.js), not pre-rendered video.

## Decisions
- **Three.js via react-three-fiber**, one fixed full-screen canvas behind the page. Sections stay real HTML, so SEO, accessibility and the contact form are untouched.
- **Camera path:** one waypoint per section (`top, projects, about, tools, process, impact, reviews, faq, contact`). Progress is measured against the sections' real offsets, with smoothstep easing so the camera dwells at each stop.
- **Scene:** aurora ribbons (shader), a starfield along the whole path, and an agent network (clusters of linked nodes) that alternates sides so page text stays clear.
- **Modes** (`pickWorldMode`): `full` on capable desktops, `lite` on small screens or weak CPUs (fewer particles, no parallax), `fallback` (the existing CSS aurora) for no WebGL or reduced motion.
- **No silent failure:** the mode and reason are written to `<html data-world data-world-reason>`; a missing WebGL, a render crash or a lost context logs to the console and falls back.

## Out of scope
Generated video, sound, bloom/postprocessing.

## Files
`src/lib/world/{scroll-path,world-mode,nodes,waypoints}.ts` (pure, unit-tested) and `src/components/world/*` (scene).
