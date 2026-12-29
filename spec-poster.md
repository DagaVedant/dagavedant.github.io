# Poster portfolio - spec

Status: built 2026-12-28, not deployed. Agreed in interview 2026-12-27. No deadline.

## Goal

A showpiece front page that impresses recruiters and hackathon/dev people,
with niche animation and nothing that looks AI-made. Still scannable.

## Sites

| URL | Content |
|---|---|
| `dagavedant.github.io/` | New poster site |
| `dagavedant.github.io/ide/` | Current VS Code site, unchanged |

- One Vite project, two HTML entry points. Poster code in `src/poster/`.
- Poster reads the existing `portfolio-data.js` and repo JSON.
- Poster has an "open in editor" button; the editor links back.

## Look

- Bold poster: huge edge-to-edge type, one accent, lots of empty space.
- Color: ocean from the photo, with the sea hero (mockup 4, chosen).
- Banned: purple/blue gradients, glassmorphism, HUD corner brackets, pulsing
  dots, repeated icon cards, centered-everything, emoji markers.

## Page, top to bottom

1. **Hero** - giant name, photo, one line, contact links. Line: "Sophomore
   building things that win hackathons."
2. **Projects** - eight big: SmartBin, Helios, PulseFlow AI, Not Going To Be
   Late To School, GardenBuddy, Infralert, MiniPad, DumpGuard NJ. The four with CAD
   explode into labeled parts in their own row. SmartBin is the full lid from
   `lid-assembly.step`. The rest in
   a compact list.
3. **Wave film** - see below.
4. **Awards** - HydroLeaf first, then six posters (photo of the venue or
   the winning build in its real colors, with the event's whole logo huge and
   see-through across it and the place or build solid in front, breaking through the letters). The project
   name goes big underneath, or the result where there was no project. Where there was a medal to win it hangs over the
   title panel from behind the picture, never over the art; then a short list.
   Real recognitions only, written as result, then event, then year.
   Taking part is not an award (`tookPart` in the data). A 3D gold medal for 1st in the nation.
5. **Teaching and 4-H** - 600+ volunteer hours, IoT classes. The official 4-H
   emblem (from nc4h.ces.ncsu.edu/4h-brand/downloads), unaltered and at least
   256 px wide so its "18 USC 707" line stays readable.
6. **Skills and resume** - tech list with brand marks, resume download.
7. **Hobbies** - cut-outs with a white paper border, like stickers on a poster, float in from
   the corners on scroll. Every line says what I like or love.
8. **Contact** - email, GitHub, Devpost, LinkedIn
   (linkedin.com/in/vedantdaga04). No phone number.

## Hero sea and water

- Real surf (pexels.com/video/1757800, Pexels License), graded to the page's teal, a
  12 s loop. `sea.mp4` for wide screens, `sea-tall.mp4` for phones, `sea.webp` the still.
- Water on the glass (`drops.js`): beads cling, heavy drops break loose and run in
  fits and starts, leaving beads behind.
- Photo sources and licenses are credited in the footer. The book cover is the
  real one from an image the user supplied; the art belongs to Penguin and its artist.

## Wave film (replaced the 3D surf race, 2026-12-28)

- Real footage of a surfer in a barrel, by Luke Cromwell
  (pexels.com/video/30346347, Pexels License: free to use and edit, credit
  optional; we credit it on the page). Graded slightly toward navy and teal.
- Scrolling plays it: the picture stays put for 2.5 screens, faster scrolling plays it
  faster, stopping stops it and scrolling back rewinds it. Reduced motion shows the still.
- "1st in the nation" stands in the sky behind the lip and sinks behind the wave;
  "Best AI/ML, twice" takes its place in the second half.
- Each file holds the picture on top and a mask of the water below it
  (30-70% of the picture's height). `wave.mp4` is for wide screens, `wave-tall.mp4`
  for phones, `wave.webp` is the still.
- Reduced motion, data saver, no WebGL or a failed download: the still, with the
  words as text.
- Why not 3D water: rebuilt twice, never passed for real.

## Animation

| Effect | Where |
|---|---|
| Liquid wipe: cursor reveals circuit traces (SmartBin PCB) surrounded by real source code, then runs down the glass | Hero photo |
| Scroll-driven exploded view | Projects with CAD |
| Click a project: its picture bursts into source code, then the GitHub repo opens | Projects |
| Cut-outs drift in from the corners, a short way, with no spin or scaling | Hobbies |

- Clicking any project goes to its GitHub repo.
- At most one or two moving things on screen at once. Models no longer assemble
  out of code, and the medal only swings a little so it is never edge-on.
- Lists have no ruled lines; only titles are extra bold.
- The burst never delays navigation more than 400 ms; no delay by keyboard
  or for new-tab clicks.
- `prefers-reduced-motion`: still images, all content visible.

## Phones

Finger drag does the wipe. Lighter 3D models. Same content.

## Spacing

8 px grid. `--pad` (side margin) is 16, 32 or 64 px; `--gap` (above and below a
section) is 48, 64 or 80 px.

## Images

- Photo: `Desktop/vedant.jpg` only. Make two hero versions to choose from:
  cut out over the name, and full-bleed sea.
- Hobbies: free-licensed stock photos turned into poster cut-outs. Ask before
  downloading; record sources in a credits line.
- Project images: use repo screenshots; where missing, CAD renders or app
  screenshots. To be checked.

## Tech

- React and Vite (existing). three / react-three-fiber and framer-motion are
  already installed.
- CAD converted once to GLB in `src/poster/assets/models`. Sources:
  `smartbin/cad/animations.blend` (assembled pose), `HackPHS/step-v6/viewer_meshes.js`,
  `Hackpad/cad/Assembly.STEP` with `Hackpad/pcb/minipad.step`,
  `Blare_Stardance_Hardware/CAD/do_not_print/Full Assembly.step`. The keycap CAD
  has no top face, so one was added; MiniPad borrows those keys. The medal is an
  original model, not the real award.
- Hobby photos, all Unsplash License (free, no credit needed): Xbox DPOdCl4bGJU, racket
  8E1Yplw6Hho, AirPods Pro fGCcqDGGI-8, Grand Prismatic Spring _3MkVwpRXcI. Raspberry Pi 5 by SparkFun (CC BY 2.0).
- RouteZero's logo comes from its own Devpost page, Edison Academy's from eams.mcmsnj.net.
- Award posters: NJIT by Ajay Suresh (CC BY 4.0); Capital Wheel by Johnny
  Silvercloud (CC BY-SA 2.0); Dallas by Raysonho, Princeton by Daderot (both CC0); the rest are Vedant's own.
- 3D loads only when its section is near; hero is readable without it.

## Done when

- Checked at 375 px and 1440 px, by keyboard, with reduced motion on.
- No console errors; `npm run lint` and `npm run build` pass.
- `/ide/` works as it does today.

## Order of work

1. Static hero mockups: three colors, two photo versions. **Vedant picks.**
2. Page layout with real content.
3. Exploded models.
4. Liquid wipe, project bursts, hobby cut-outs.
5. Move VS Code site to `/ide/`, test, review.
