# Ace Morgado — Portfolio

Personal portfolio site. React 19 + TypeScript + Vite, no CSS framework, no router,
no state library. Runtime dependencies are `react` and `react-dom` and nothing else.

**Live:** https://acemorgado.netlify.app

---

## Commands

```bash
npm install
npm run dev       # dev server on http://localhost:5173
npm run build     # tsc -b && vite build → dist/
npm run preview   # serve dist/ locally
npm run lint      # eslint
```

`npm run build` typechecks first, so a type error fails the build rather than
shipping. TypeScript runs with `strict` and `noUncheckedIndexedAccess`.

---

## Where things live

```
src/
  config/
    identity.ts         The one source of truth for everything that is a plain
                        value: name, role, tagline, URL, email, location, socials,
                        and SEO copy. It imports nothing, so vite.config.ts can
                        read it at build time and inject the URL into index.html —
                        which is why the canonical URL is now written once instead
                        of in five places that drifted apart.
    site.ts             Re-exports identity, then derives the values that need the
                        content modules (hero stat counts from projects/skills/
                        education). Components import from here.
  data/
    projects.ts         Project cards.
    skills.ts           Skills grid + filter categories.
    education.ts        About-section carousel + interests.
  components/
    Navbar.tsx          Sticky nav, scroll spy, scroll progress, theme toggle, mobile sheet.
    Hero.tsx            Availability pill, role typewriter, CTAs, portrait, stat strip.
    About.tsx           Bio, local clock, education carousel.
    Skills.tsx          Filterable skills grid.
    Projects.tsx        Project cards in mock browser frames.
    Contact.tsx         Email + copy button, resume download, social cards, meta row.
    Footer.tsx
    Icon.tsx            Inline UI icon set (arrows, menu, sun/moon, download, …).
    TechIcon.tsx        Inline technology brand marks for the skills grid.
    Picture.tsx         <picture> wrapper: AVIF/WebP sources with a fallback <img>.
    Reveal.tsx          IntersectionObserver scroll-in wrapper.
  hooks/
    useTheme.ts             Dark/light, persisted, follows the OS until you choose.
    useScrollState.ts       One rAF-throttled listener → scrolled / progress / activeId.
    usePrefersReducedMotion.ts
  style/
    tokens.css          Design tokens. Every colour, space, radius, and duration.
    base.css            Reset, gradient-mesh backdrop, focus rings, reduced-motion.
    utilities.css       .container / .section / .btn / .pill / .card / .reveal / .eyebrow
    <Component>.css     One file per component.
tools/
  masters/              Full-resolution image originals. The optimize script reads
                        from here and never overwrites them.
  optimize-images.sh    Re-encodes masters into the AVIF/WebP/fallback trio in src/assets.
  og-card.html          Source for public/og.jpg (see below).
  build-og-card.sh      Renders og-card.html → public/og.jpg.
  resume.html           Source for public/resume.pdf (see below).
  build-resume.sh       Renders resume.html → public/resume.pdf.
unused-assets/          Files the site no longer references. Safe to delete.
```

### Adding a project

Append to `src/data/projects.ts`. The `image` field is an `ImageSource` — the
formats worth shipping, plus the fallback's real intrinsic size:

```ts
import shot from '../assets/yours.png'
// ...and yours.avif / yours.webp if the optimize script kept them
image: { avif: shotAvif, webp: shotWebp, src: shot, width: 1023, height: 441 }
```

`width` and `height` describe `src` (the fallback the `<img>` points at) and
must be its **real** pixel dimensions — the card reserves the box from them
before any bytes arrive, so a wrong value shows up as a layout shift rather than
a silent no-op. `avif` and `webp` are optional: `<Picture>`
(`src/components/Picture.tsx`) lists whichever formats are present, best first,
and the browser takes the first it understands.

Do not hand-encode the derivatives. Drop the screenshot in `tools/masters/`, add
a row to `tools/optimize-images.sh`, and run it — see [Images](#images). It only
keeps a modern format that actually beats the fallback, so `image` may
legitimately carry only `src` (StreamVault does: a flat-colour UI screenshot PNG
stores smaller than any AVIF of it). Importing a variant the script chose not to
keep fails the build, which is the intended safety net.

Cards alternate which side the screenshot sits on automatically. `featured: true`
enlarges the title and adds a pill; it no longer changes the grid span, so there
is no way to end up with an orphaned empty cell.

### Adding a skill

Append to `src/data/skills.ts`. `id` is typed as `TechId`, so it will only compile
if a matching brand mark exists in `src/components/TechIcon.tsx` — add the mark
first. Marks are inline SVG rather than image files: sharp at any DPI, one fewer
request each, and each one carries its own brand colour. For a logo too intricate
to redraw faithfully, use `art: { mono: 'PG' }` for a brand-coloured monogram —
a recognisable monogram is honest, a bad freehand trademark is not.

---

## Design system

Tokens live in `src/style/tokens.css`. Nothing else declares a raw colour.

Colours are stored as **RGB channel triplets**, not `#hex`:

```css
--accent-rgb: 192 132 252;
--accent: rgb(var(--accent-rgb));
```

That lets any alpha variant be written inline as
`rgb(var(--accent-rgb) / 0.14)` and still track the active theme. The earlier
version hardcoded `rgba(170, 59, 255, …)` in about eight places, none of which
changed when the theme did.

Light mode is `[data-theme='light']` on `<html>`. The accent drops from `#C084FC`
to `#7C3AED` there, because `#C084FC` does not clear WCAG AA on a white surface.

Type and spacing are fluid — `clamp()` on `--step--1` … `--step-5`, `--gutter`,
and `--section-y` — so there is no breakpoint where text or rhythm jumps.

### Responsive approach

Layout is intrinsic first. Grids use
`repeat(auto-fill, minmax(min(9.5rem, 100%), 1fr))`, which changes column count
with available width and needs no breakpoint at all. Explicit media queries exist
in only four places, each for a real structural change:

| Breakpoint | What changes |
| --- | --- |
| 400px | Skills grid pinned to 2 columns so cards stay legible at 320px |
| 560px | Hero stat strip goes 2-up with the third spanning |
| 860px | Nav swaps between the mobile sheet and the desktop links |
| 900px | Project cards and the About panel go side-by-side |

### Accessibility

- Skip link to `#main`; `:focus-visible` rings on every interactive element
- The mobile sheet locks body scroll, closes on Escape, returns focus to its
  trigger, and is `inert` when closed
- Off-screen carousel slides are `aria-hidden` and `inert`
- Filter buttons use `aria-pressed`, not a tablist — they filter a grid in place
  rather than swapping panels, and mislabelling them promises arrow-key
  navigation that does not exist
- `prefers-reduced-motion` is honoured twice: as a global CSS kill switch, and in
  JS, so the typewriter renders static text and the carousel timer never starts
- Every project link names its project (`"OptiSched source code on GitHub"`), so a
  screen reader's link list has no ambiguous duplicate "GitHub" entries

---

## Images

Every file in `src/assets/` is a derivative. The full-resolution originals live
in `tools/masters/`, which the pipeline reads and never writes to. To change an
image, replace its master and run:

```bash
./tools/optimize-images.sh   # needs ffmpeg (libaom-av1) and ImageMagick 7 (magick)
```

For each master it encodes three candidates — AVIF, WebP, and the master's own
format — and **keeps a modern format only when it is actually smaller than the
fallback**. That is not ceremony: a flat-colour UI screenshot can PNG-compress
to a third of its AVIF, so shipping the AVIF "because AVIF is smaller" would make
that image cost more, not less. Losing candidates are deleted so a stale
derivative can never be imported by accident — and if a data file imports a
variant the script dropped, the build fails loudly. CRF and quality are tuned
per image (the portrait gets the most generous budget; UI screenshots stay tight
because their small text smears first). The current set ships ~59% fewer bytes to
a modern browser than the masters.

## Social preview image

`public/og.jpg` is a 1200×630 card referenced by the `og:image` and
`twitter:image` tags in `index.html`. Its source is `tools/og-card.html`;
regenerate it with:

```bash
./tools/build-og-card.sh     # needs a Chromium/Chrome binary and ImageMagick 7
```

That screenshots the card in headless Chromium — the same engine that renders the
live site, so the mesh gradient and web fonts match production — then re-encodes
to a progressive JPEG. JPEG, not PNG: the card contains a photograph, and
palette-quantising it to a reasonable PNG budget posterises the face.

The card mirrors `tokens.css` but does **not** read from `src/config`, so if you
change your name, role, tagline, or URL, edit `tools/og-card.html` and re-run the
script — it will not update itself.

## Resume

`public/resume.pdf` is linked from the hero and the contact card, gated on
`site.resumeUrl` in `src/config/identity.ts`. Its source is `tools/resume.html`,
a single-column print-stylesheet document; regenerate it with:

```bash
./tools/build-resume.sh      # needs a Chromium/Chrome binary; pdfinfo checks it stays one page
```

The resume mirrors `identity.ts`, `skills.ts`, `projects.ts`, and `education.ts`
by hand rather than importing them — those modules pull in image files and a
React component that mean nothing in the Node process rendering the PDF. So if
you change your role, add a project, or add a skill, update `tools/resume.html`
too. If you remove the PDF, set `resumeUrl` to `undefined` in `identity.ts` or
the site will offer a download that 404s.

## Deploying

Hosted on **Netlify**. `netlify.toml` carries the whole configuration — build
command, publish directory, security headers, and cache policy — so a deploy
needs no dashboard settings and no environment variables. Assets under `/assets`
are content-hashed and cached for a year as `immutable`; `index.html` and the
unhashed files in `public/` revalidate so a new bundle or resume is picked up at
once.

`.github/workflows/ci.yml` runs `npm run lint` and `npm run build` (which
typechecks first) on every push to `main` and every pull request, so a type
error or lint failure is caught before it reaches a deploy.

The output is a plain static bundle, so any static host works if you are not on
Netlify. Anything in `public/` is copied verbatim into `dist/` whether or not a
page references it — check it before adding files there.
