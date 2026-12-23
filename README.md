# Nalesh Kumar B · Portfolio

A single-page React portfolio for a software developer working across mobile applications, backend services and REST APIs. It includes four project case studies and an optional WebGL assembly in About.

[Production site](https://nalesh-portfolio.vercel.app/) · [Design system](DESIGN.md)

## Run locally

Tested on Windows with Node 24.22 and npm 11.19. Use the committed npm lockfile.

```sh
npm ci
npm run dev
```

## Validate a production build

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium firefox webkit
npm test
npm run preview
```

Playwright starts its own preview on port 4174, so build first and leave that port available. Install browser binaries once per Playwright version. On Linux CI, use `npx playwright install --with-deps`. Test failures retain traces under `test-results/`. The tests intercept the mail link before it reaches the operating system.

## Architecture

```text
src/
  App.tsx                 Section order and initial fragment focus
  index.css               Theme tokens, local fonts, responsive layout and motion
  data/                   Typed content
  sections/               Hero through Contact
  components/
    core/                 Optional Three.js renderer, assembly and poster
    architecture/         Accessible project data flows
    navigation/           Fixed navigation and footer
    projects/             Project cards, illustrations and native dialog
    ui/                   Shared controls, portrait and form
  hooks/                  Section tracking and scene visibility
  lib/                    Shared helpers
public/                   Résumé, portrait, scene still, icons and preview
tests/                    Playwright and axe checks
vite.config.ts            Asset splitting, metadata and Person structured data
```

## Content

| File in `src/data` | Edit here |
| --- | --- |
| `personal.ts` | Name, role, location, introduction, About, portrait framing, résumé and contact links |
| `experience.ts` | Employment, dates and responsibilities |
| `projects.ts` | Project facts, results, optional architecture nodes and URLs |
| `skills.ts` | Skill groups and filter choices |
| `education.ts` | Qualifications, dates and institutions |
| `certificates.ts` | Credential details and optional verification links |
| `navigation.ts` | Navigation order and labels. Keep IDs aligned with the sections in App. |

Replace `public/resume.pdf` to refresh the résumé. Missing portraits fall back to initials. Published project and credential URLs are optional. Leave unavailable ones as `null`. Project artwork is keyed by project ID in `ProjectArt.tsx`. These are illustrations, and the separate data-flow diagrams render only when the typed content supplies a flow.

The form validates locally and opens a URL-encoded `mailto:` draft in the visitor's email application. The visitor sends it there. A retry link and direct email address are available if the handoff fails. There is no backend, analytics endpoint or email delivery service.

## Scroll and motion

Native anchors and browser history control navigation. `useStoryScroll` updates the current navigation link as the reading position or layout changes. The portrait entrance and smooth scrolling honor the visitor's reduced-motion setting.

## How the engineering core works

- `EngineeringCore.tsx` owns accessible controls and pointer input. Drag to turn the assembly, use **Rotate** for a quarter turn or select **Explode view** to see the connectors. **Assemble** returns the modules to their original spacing.
- A single Fiber root in `Scene.tsx` uses a WebGL2 context. It observes the size of its containing element. The lazy scene and Three chunks stay off the critical page bundle. Small screens and devices without hover defer initialization until interaction.
- `model.ts` instances 26 casing modules around the center, 54 connectors and six satellites. It also builds orbital paths and directional lighting. `materials.ts` creates small panel textures and uses Drei's shader material helper for beacon points. There are no downloaded models, HDR environments or postprocessing passes.
- The renderer requests frames while an input settles. It stops when idle, hidden or out of view. `config.ts` caps pixel density and lowers mesh detail on smaller or lower-core devices. The frame loop can reduce resolution during slow bursts. Unmount releases listeners, buffers, materials, textures and the renderer.
- `public/core.webp` is a transparent capture of the assembled model. It covers loading, reduced motion, data saver, missing WebGL, initialization errors and context loss. The renderer is released when the About disclosure closes.

## Deployment

Vercel can build with `npm run build` and publish `dist/`. The app uses root-relative public assets and native fragment links. No environment variables, server functions or route rewrites are needed. Update the canonical origin in `vite.config.ts` if the production address changes. Check that the generated HTML and social preview use the same origin before publishing.
