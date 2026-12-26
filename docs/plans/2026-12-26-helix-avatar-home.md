# Plan: Helix avatars on the home page (2026-12-26)

Design approved as a clickable mockup: `helix-film-ready/mockup-portfolio-helix.html`.
The 3D planet on `/` gives way to the Helix avatars. Local only: no commit, push or deploy
without David's approval.

Branch: `feat/videos-leads-inbox` (it already holds the two new videos, uncommitted).
Code written by Claude unless David picks another builder in model-gate.
Read the matching guide in `node_modules/next/dist/docs/` before any Next-specific code (AGENTS.md).

## What stays

- Hero content: headline, hiring / partnership pills, availability, evidence demo, tool marquee.
- Filters, automations block, non-Helix projects, case modal, `/projects/<slug>`, `/notes`, `/n8n`.
- About, Tools, How I work, Impact, Reviews, FAQ, Contact.
- English and Spanish: every new string goes in `src/lib/i18n/translations.ts`.
- `pickWorldMode` rules (`full` / `lite` / `fallback`); the fallback reason is still logged.

## Design system

The site's own tokens and buttons (`btn-primary`, `glossy-pill`), dark background. No new fonts.
Avatar palettes are the official ones from Helix (Hub: violet fading to silver).
No matrix or terminal look. Motion stops with reduced motion.

## Tasks

Each one is finished and checked before the next.

### 1. Stage logic, test first
- Create `src/lib/world/helix-stage.ts` and `helix-stage.test.ts`.
- Pure functions: which mode the scroll is in (hero, what, work, rest, contact), intro step 0–4,
  focused desk 0–8, and each avatar's target position and size per mode and screen width.
- Edge cases: missing section, zero height, narrow screen. Bad input returns the resting pose and says so.

### 2. Avatar scene
- Create `src/components/world/HelixScene.tsx`, `helix-avatar.ts` (model) and `helix-props.ts`
  (beams, documents, checks, example lead cards, confetti). Plain three.js, no new dependency.
- `World3D.tsx` loads it instead of `WorldScene`. Without WebGL the CSS aurora stays.
- `lite` mode: fewer particles, lower pixel ratio, no glow sprites.

### 3. "What is Helix" section
- Create `src/components/sections/HelixIntro.tsx` (id `helix`), between Hero and Projects.
- Five steps, about half a screen of scroll each, with the "Helix in 60 seconds" video.
- Add "Watch Helix in 60 seconds" to the hero, next to the work button.
- Without 3D: the five steps show as a normal list.

### 4. One desk at a time
- Create `src/components/HelixShowcase.tsx`; it replaces the flagship desk block in `ProjectsGrid`
  when no filter is active.
- Problem, "What Helix does" (new `does: LocalizedText` on the nine desks in `data/projects.ts`),
  tags, Video / Cover, live demo, full case, "View all".
- "Skip to work" and "Let's talk" stay reachable; they must not cover the Nav or BackToTop.
- With the Helix filter, the desks still show as cards.
- A test checks that the nine desks have `does` in both languages.

### 5. Checks, then remove the planet
- `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- Browser at 1280 and 375 wide: each step, each desk, both languages, reduced motion, console clean,
  videos load, no horizontal scroll.
- Open each live demo link and report any that asks for a password.
- Delete the planet components and their `lib/world` files once nothing imports them.

## Not verified by this plan

Frame rate on a real phone: David checks it on a preview deploy, after approving one.
