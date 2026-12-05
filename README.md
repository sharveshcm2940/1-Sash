# OneSash — cinematic landing page

React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion. Typeface: Inter (Rasmus Andersson, SIL Open Font License); JetBrains Mono appears only in the boot console. The hero is an interactive
retro robot rendered on a `<canvas>` that wakes up, then follows the visitor's cursor
(or touch) with its eyes and head.

```bash
npm install
npm run dev            # http://localhost:5173 (draft articles visible)
npm run build          # type-check, client + SSR build, prerender every page, sitemap/robots/llms
npm run validate:seo   # crawl dist/ for SEO errors
npx vite preview       # serve the production build
npm run assets         # regenerate robot, logo, OG and icon assets from source-assets/
```

Before deploying, copy `.env.example` to `.env.production` and set `VITE_SITE_URL`.

## Enquiries (frontend-only)

`/contact/#enquiry` has a project enquiry form that prepares a message and opens
WhatsApp or the visitor's email app — nothing is stored or sent by the site. Set the
official number and address in `src/data/siteContent.ts` (`contact.whatsapp`,
`contact.email`, with `verified: true`); until then the build warns and the form can
only copy the message. `npm test` runs the message/URL tests. Details and team reply
templates: [docs/cro/](docs/cro/00-completion-report.md).

## SEO, AEO and GEO

Every URL is prerendered to static HTML with its own title, description, canonical,
Open Graph tags and JSON-LD, all defined in `src/seo/routes.ts`. The audit, keyword
map, content calendar, crawler policy, analytics plan and deployment checklist are in
[docs/seo/](docs/seo/00-completion-report.md).

## Editing content

All copy, services, projects, contact details and social links live in
`src/data/siteContent.ts`. Items marked **PLACEHOLDER** (projects, email, phone,
location, social URLs) are not real data — replace them before launch.
To add a project image, put it in `public/assets/projects/` and set `image`.

## Robot: how it works

`src/utils/frameLoader.ts` picks one of two asset modes at runtime:

| Mode | When | Assets |
| --- | --- | --- |
| **layered** (current) | no frame sequence present | `public/assets/robot/robot-body.webp`, `robot-head.webp`, `eye-left/right.webp`, `layers.json` |
| **sequence** | `layers.json` has `"sequence": true` (set by the pipeline) | transparent WebP frames + manifest with per-frame eye coordinates |

**Layered (still-image) mode** — built by `scripts/prepare-assets.mjs` from the
single supplied robot image (`source-assets/robot-reference.webp`). The script cuts
the robot from its background, splits a stationary body from a movable head, and
separates the eye light from the visor glass. At runtime the head translates/tilts
around the neck while the eyes move inside the visor ahead of the head, blink, and
grow slightly when the cursor gets close. Every pixel comes from the original image.

**Sequence mode** — for a recorded head-turn video. Run the pipeline (needs Python 3,
FFmpeg on PATH):

```bash
pip install -r scripts/robot-pipeline/requirements.txt
python scripts/robot-pipeline/build_frames.py path/to/robot.mp4 --neck-y 0.70
```

It extracts 24 FPS frames, tracks the amber eyes, interpolates gaps, median-filters
the track, cuts frames out with rembg `isnet-general-use`, keeps the first frame's
body so the shoulders never move, writes `frames/manifest.json` and sets `"sequence": true` in `layers.json` (re-running `npm run assets` resets that flag). The site then
switches automatically to the 40×40 cursor→frame lookup (`src/utils/poseMapper.ts`):
among the frames matching the cursor direction it chooses the one closest to the
playhead, and the playhead eases toward it at up to 90 frames/s
(`SequencePlayhead` in `src/utils/animationController.ts`). The resting frame loads
first; the rest stream in afterwards.

Behaviour shared by both modes: cursor + touch tracking, look-around after 3 s idle,
return to rest, `prefers-reduced-motion` support (smaller, calmer movement, no idle
wandering or blinking), rendering paused when the hero is off-screen.

## Boot sequence

The boot counter is driven by bytes actually received for the robot assets
(`fetchAllWithProgress`). The screen is held for a short minimum (2.3 s, 0.5 s with
reduced motion) so the wake-up is visible; the boot eyes then fly to the exact
on-canvas eye positions before the robot powers on.

## Branding

`public/assets/branding/onesash-logo.webp` is the supplied logo with its black field
made transparent (alpha from luminance; shapes and white colour unchanged).
`onesash-logo-nav.webp` is the same artwork without the tagline line, for the nav
bar where the tagline would be too small to read. Originals are in `source-assets/`.
