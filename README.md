# Ace Morgado — Portfolio

Personal portfolio site. React 19 + TypeScript + Vite, no CSS framework, no router,
no state library, no form library, no 3D library. Runtime dependencies are `react`
and `react-dom` and nothing else — including the rotating skill globe, which is
[arithmetic on a 2D canvas](#the-skills-globe).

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

The contact form is the one thing that cannot be exercised locally — neither `dev`
nor `preview` has a Netlify layer, so its POST 404s. See
[The contact form](#the-contact-form).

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
    projects.ts         Project cards + the long-form case study behind each one.
    services.ts         "What I build" offers and the four-step process strip.
    skills.ts           Skills index + filter categories. Feeds both the globe and
                        the typographic list under it.
    education.ts        About-section carousel + interests.
    techMarks.tsx       Inline technology brand marks, and `techColor()` for the
                        globe. Data rather than a component, because two things
                        consume it and a module exporting both a component and a
                        value defeats fast refresh.
  components/
    Navbar.tsx          Sticky nav, scroll spy, scroll progress, theme toggle, mobile sheet.
    Hero.tsx            Availability pill, role typewriter, CTAs, portrait, stat strip.
    About.tsx           Bio, local clock, education carousel.
    Skills.tsx          Filter chip row, the globe, and the <dl> skills index.
    SkillGlobe.tsx      Rotating 3D skill sphere on a 2D canvas. Decorative — see
                        [The skills globe](#the-skills-globe).
    Projects.tsx        Project cards in mock browser frames, each with a <details> case study.
    Services.tsx        What I build, how the work runs, and the closing CTA.
    Contact.tsx         Form, email + copy button, resume download, social cards, meta row.
    ContactForm.tsx     Netlify Forms contact form — see [The contact form](#the-contact-form).
    Footer.tsx
    Icon.tsx            Inline UI icon set (arrows, menu, sun/moon, download, …).
    TechIcon.tsx        Renders one brand mark from `data/techMarks` on its tile.
    Picture.tsx         <picture> wrapper: AVIF/WebP sources with a fallback <img>.
    Reveal.tsx          IntersectionObserver scroll-in wrapper.
  hooks/
    useTheme.ts             Dark/light, persisted, follows the OS until you choose.
    useScrollState.ts       One rAF-throttled listener → scrolled / progress / activeId.
    usePrefersReducedMotion.ts
  style/
    tokens.css          Design tokens. Every colour, space, radius, and duration.
    base.css            Reset, gradient-mesh backdrop, focus rings, reduced-motion.
    utilities.css       .container / .section / .btn / .pill / .card / .reveal /
                        .eyebrow / .techTile + .techMono (shared by Skills and
                        Projects, so they cannot live in either component's file)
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

### Writing a case study

`caseStudy` on a project is optional; supply it and a "Read the case study"
disclosure appears on the card. It is a native `<details>`, so it works with no
JavaScript, gets the right role and `aria-expanded` for free, and opens when the
browser's find-on-page hits text inside it.

```ts
caseStudy: {
  problem: 'The situation the project exists to change, before any solution.',
  decisions: [{ title: 'The call you would defend', detail: 'Why, in a sentence or three.' }],
  challenge: 'Optional — the thing that cost real time.',
  outcomes: ['Optional — measured results only.'],
}
```

`challenge` and `outcomes` are optional and an absent field renders **no heading
at all**, which is the point: an empty "Results" heading reads as an unfinished
site and an invented number under it is worse. Both are currently missing from
both projects on purpose — the note at the foot of `src/data/projects.ts` says
what to put there and why nobody else can write it.

### Adding a service

Append to `src/data/services.ts`. Two rules that file is held to, both of which are
about not writing cheques the site cannot cash:

- **Nothing outside the stack.** Every service must be buildable with what
  `skills.ts` claims. Offering work you cannot do is how a good first call becomes
  a bad second one.
- **Ranges, never quotes.** `timeline` is an honest span for *scoped* work. There
  is no price anywhere on the site, deliberately: a number with no scope attached
  is either an anchor you regret or a filter that removes the good enquiries along
  with the bad.

`stack` is typed as `TechId[]`, so the logos are the same set the skills grid uses
and there is no second table to keep in step. The closing CTA copy switches on
`site.availableForWork`, the same flag the hero pill reads — one place to change,
and no way to leave a stale "open to work" line behind.

### Adding a skill

Append to `src/data/skills.ts`. `id` is typed as `TechId`, so it will only compile
if a matching brand mark exists in `src/data/techMarks.tsx` — add the mark
first. Marks are inline SVG rather than image files: sharp at any DPI, one fewer
request each, and each one carries its own brand colour. For a logo too intricate
to redraw faithfully, use `art: { mono: 'PG' }` for a brand-coloured monogram —
a recognisable monogram is honest, a bad freehand trademark is not.

Adding one also adds a node to the globe, which reads the same list.

---

## The skills globe

`SkillGlobe.tsx` is a rotating sphere of the seventeen skills, drawn with Canvas 2D
and arithmetic. **No 3D library.**

That was a deliberate trade rather than a limitation. Three.js with
react-three-fiber is ~150KB gzipped — it would more than triple this site's
JavaScript payload and end the "runtime dependencies are `react` and `react-dom`
and nothing else" claim in the first paragraph of this file, in exchange for
spinning seventeen labels. The maths is the cheaper and more interesting answer.

How it works, briefly:

- Nodes are distributed by **Fibonacci lattice** — `y` stepped evenly with a
  half-step offset that clears both poles, `theta` advanced by the golden angle
  `π(3 − √5)`. Even spacing with no clustering, and no lat/long seam.
- Yaw and pitch rotation matrices, then a weak perspective divide
  `k = CAMERA_DISTANCE / (CAMERA_DISTANCE − z)`. Nodes are drawn back to front with
  alpha and scale driven by depth, which is what sells the third dimension.
- Easing is framerate-independent — `1 − exp(−dt/τ)` to approach, `exp(−dt/τ)` to
  decay — so a 120Hz display and a struggling phone spin at the same rate. `dt` is
  clamped so returning to a backgrounded tab does not jump the sphere a full turn.
- Per-frame state lives in refs, not `useState`. Sixty re-renders a second that all
  produce identical markup is pure waste.
- The loop stops entirely when the globe scrolls off screen (`IntersectionObserver`)
  or the tab is hidden (`visibilitychange`), and device pixel ratio is capped at 2.
- A canvas cannot inherit CSS custom properties and `ctx.font` will not resolve
  `var()`, so text colour and the font stack are read once from
  `getComputedStyle` and re-read when a `MutationObserver` sees `data-theme`
  change on `<html>`.

### What it draws, and why it looks the way it does

Four layers, back to front:

1. **A still aperture ring and a 48-step tick dial**, in screen space, never
   rotated. It is the one element that holds position while everything inside
   turns — which is the difference between a diagram and a screensaver.
2. **A graticule** of five latitude rings and six meridians.
3. **A hairline mesh** of great-circle arcs between technologies that sit within
   60° of each other on the sphere. This is the only mark on the canvas that
   *means* something rather than describing the sphere: it makes seventeen loose
   dots read as one connected stack. Filtering fades any link that leaves the
   active category, so a chip lights up a wired cluster rather than scattered dots.
4. **The dots and names** — each dot in its technology's own brand colour, each
   name set at one fixed monospace size on a short leader line beside it.

Two things here were got wrong first, and the notes are worth keeping because
neither failure is obvious from the code:

- **The falloff, not the line count, is what matters.** The first version drew
  three tilted rings with depth-scaled bold labels over a blurred purple radial
  gradient — the stock generated-globe look. Overcorrecting to two great circles
  and no glow was worse in the other direction: it read as a circle with a stray
  arc in it, with nothing for the point cloud to sit on. What separates a drafted
  globe from a wireframe basket is that the graticule's alpha runs with the *cube*
  of depth, so the far face nearly vanishes.
- **Mesh edges have to be arcs, not straight lines.** A chord between two points
  60° apart bows away from the surface by `r(1 − cos 30°)` ≈ 0.13r — about 27px on
  a 200px sphere — so it visibly cuts through the globe and reads as a bug. Six
  steps of spherical interpolation per edge keeps it under a pixel.

Two performance notes, since both layers need per-segment alpha and `strokeStyle`
only holds one value per `stroke()`:

- Segments are bucketed by depth into seven `Path2D` objects and each is stroked
  once, which turns ~530 `beginPath`/`stroke` pairs per frame into seven.
- Edge pairs, and the `acos`/`sin` terms each arc needs, are computed once at
  module scope. The lattice is a pure function of `skills.length`, so per-frame
  recomputation would be thousands of dot products a second for a constant answer.

The accent colour appears in exactly one place: four 5px cardinal ticks. The brand
colours belong to the technologies.

### Why the section has no card grid

The Skills section is a heading, the filter chip row, the globe, and then a
typographic `<dl>` index — no cards. A grid of seventeen identical bordered tiles
was both the least information-dense way to present a list of names and the most
templated-looking. The index is denser, selectable, findable with ⌘F, and reads as
an editorial spec sheet rather than a component gallery.

That index is also what makes the globe's label-dropping acceptable — see below.

### The accessibility contract

The globe is **decorative and nothing depends on it.**

- The canvas is `aria-hidden` with no `tabindex`. Every name it draws is also real
  text in the `<dl>` index below — grouped under its category, which the `<dt>`/`<dd>`
  pairing announces — so nothing is lost by hiding it, and a canvas that announced
  seventeen labels it cannot let you focus or act on would be worse than one that
  stays quiet.
- The index is what makes the label overlap test a design decision rather than lost
  content. On a small canvas the sphere legitimately prints only eight or nine of
  the seventeen names: front-hemisphere labels win collisions over deeper ones, and
  the rest are dropped until rotation brings them round. That is only acceptable
  because the complete list is a few hundred pixels below it.
- The filter chips are the single source of truth. The globe *reacts* to them —
  matching nodes stay lit, the rest ease down to faint ghosts. Control flows one
  way, and nothing is reachable only through the canvas.
- Under `prefers-reduced-motion` no animation frame is ever scheduled. It paints one
  static, pleasantly-angled still and repaints only when the filter changes.
- If the browser hands back no 2D context, the sphere is simply absent. The skills
  list is untouched.
- `touch-action: pan-y` on the canvas, so dragging to spin never traps page scroll
  on a phone.

Dragging follows the hand, and the sign is not a preference — it is what the
projection demands. In `project`, a point on the near face at `(0, 0, 1)` maps to
`rx = −sin(yaw)`, so *increasing* yaw sweeps the front of the sphere **left**.
Both pointer deltas are therefore subtracted. Adding them, which is the intuitive
reading, inverts the gesture.

---

## The contact form

`ContactForm.tsx` posts to **Netlify Forms**. There is no runtime dependency, no
API key in the bundle, and no serverless function to keep alive — the host
intercepts the POST, stores the submission, and emails it on.

**Three things must hold, or it silently stops working:**

1. **The detection stub in `index.html` must match the React form.** Netlify
   registers a form by parsing the *built* HTML at deploy time, and the real form is
   rendered by React, so the build never sees it. The hidden static `<form
   name="contact">` near the top of `<body>` is what gets found. Every field name
   there must match a field in `ContactForm.tsx`; an input the stub does not declare
   is dropped from the stored submission with no error.
2. **`form-name` must be posted in the body.** For an AJAX submission Netlify keys
   the record off that hidden field, not off the form's `name` attribute.
3. **Form detection must be enabled in the Netlify UI** — Forms → Usage and
   configuration → Form detection — and the site redeployed afterwards. It is
   opt-in. Until it is on, none of the above does anything. Note the ordering:
   enabling the toggle does nothing to the deploy already live, so a build that
   predates it stays broken until the next push. Flipping the switch and reloading
   the site is not enough.

**To check whether detection actually ran, read the deployed HTML.** A processed
build rewrites the stub — it strips `data-netlify` and `data-netlify-honeypot` and
injects `<input type="hidden" name="form-name" value="contact" />`:

```console
$ curl -s https://acemorgado.netlify.app/ | grep -A2 '<form'
<form hidden method='POST' name='contact'><input type='hidden' name='form-name' value='contact' />
```

If `data-netlify="true"` is still there in production, the build never registered
the form and every submission will 404 no matter what the dashboard says. That
makes the deployed page self-diagnosing, and it is a faster answer than reading
build logs. To test the endpoint without opening a browser:

```console
$ curl -X POST https://acemorgado.netlify.app/ \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    --data-urlencode 'form-name=contact' --data-urlencode 'name=test' \
    --data-urlencode 'email=you@example.com' --data-urlencode 'subject=test' \
    --data-urlencode 'message=test' -o /dev/null -w '%{http_code}\n'
200
```

A 200 returns Netlify's own "Thank you!" page. Anything else is a real failure —
check the three conditions above in order.

Then add your address under Forms → Settings → Form notifications to have
submissions emailed to you.

**It cannot work on localhost.** `npm run dev` and `npm run preview` have no
Netlify layer, so the POST to `/` 404s and the form shows its error branch. That is
expected. Test it on a deploy preview.

Implementation notes:

- State is a discriminated union (`idle` / `submitting` / `sent` / `failed`), not
  three booleans — which would admit "sent and failed at once" and make every
  render order-dependent.
- The body is `application/x-www-form-urlencoded`. Netlify does not accept JSON.
- Validation is the browser's (`required`, `type="email"`, `maxLength`). The invalid
  styling uses `:user-invalid`, not `:invalid` — `:invalid` matches a `required`
  field that is merely still empty, so every field would be outlined red before the
  visitor typed anything.
- The honeypot is `hidden`, not `.srOnly`. A visually-hidden decoy asks a screen
  reader user to skip a field that would silently discard their message.
- The live region for the sent/failed announcement is rendered empty on every pass
  rather than inserted with its text, because a live region has to already exist in
  the DOM for a change to it to be announced.
- The `mailto:` row is kept below the form as the fallback, and it is what the error
  branch points at — so it must not be moved below the fold.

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
`--rose-rgb`, the form-error hue, is darkened the same way and for the same reason
— rose-400 on white is about 2.4:1, which fails AA outright. It is deliberately a
separate hue from the accent: an error tinted the same purple as every link and
button on the page reads as information, not as something that went wrong.

Type and spacing are fluid — `clamp()` on `--step--1` … `--step-5`, `--gutter`,
and `--section-y` — so there is no breakpoint where text or rhythm jumps.

### One trap worth knowing: `--reveal-extra`

`.reveal` in `utilities.css` owns `transition` on every element it wraps, for the
fade-and-slide entrance and its stagger. A component stylesheet that declares its
own `transition:` on the *same* element has equal specificity and loads later, so
it silently replaces the whole declaration — the entrance stops animating and
nothing errors. `.projectCard` and the since-removed `.skillCard` both did this.

So a `.reveal` element contributes its own transitions through a custom property
instead:

```css
.serviceCard {
  --reveal-extra:
    border-color var(--dur-mid) var(--ease-out),
    box-shadow var(--dur-mid) var(--ease-out);
}
```

`transform` must **not** appear in `--reveal-extra`: a property can only appear
once in a transition list, and Reveal already owns transform for the entry slide.
A hover lift therefore belongs on a child — `.projectCard` lifts its screenshot
frame, `.serviceCard` its icon.

### Responsive approach

Layout is intrinsic first. Grids use
`repeat(auto-fill, minmax(min(9.5rem, 100%), 1fr))`, which changes column count
with available width and needs no breakpoint at all. Explicit media queries exist
in only five places, each for a real structural change:

| Breakpoint | What changes |
| --- | --- |
| 400px | Globe canvas and its labels shrink so the sphere still fits at 320px |
| 520px | Services CTA button takes the full row instead of sitting beside the copy; contact form's name/email row stacks; the email pill becomes a two-row block so the address is never truncated |
| 560px | Hero stat strip goes 2-up with the third spanning |
| 860px | Nav swaps between the mobile sheet and the desktop links |
| 900px | Project cards and the About panel go side-by-side |

### Accessibility

- Skip link to `#main`; `:focus-visible` rings on every interactive element
- The mobile sheet locks body scroll, closes on Escape, returns focus to its
  trigger, and is `inert` when closed
- Off-screen carousel slides are `aria-hidden` and `inert`
- Filter buttons use `aria-pressed`, not a tablist — they filter a list in place
  rather than swapping panels, and mislabelling them promises arrow-key
  navigation that does not exist
- The skills globe is decorative and load-bearing for nothing — see
  [The accessibility contract](#the-accessibility-contract)
- The contact form relies on the browser's own validation and `:user-invalid`, its
  honeypot is `hidden` rather than visually hidden, and its outcome is announced
  through a live region that exists before it has anything to say — see
  [The contact form](#the-contact-form)
- Case studies are native `<details>`, so the role, `aria-expanded`, keyboard
  handling, and find-on-page expansion are the browser's rather than reimplemented
- `prefers-reduced-motion` is honoured twice: as a global CSS kill switch, and in
  JS, so the typewriter renders static text, the carousel timer never starts, and
  the globe never schedules an animation frame
- Every project link names its project (`"OptiSched source code on GitHub"`), so a
  screen reader's link list has no ambiguous duplicate "GitHub" entries. The case
  study toggles do the same, via visually-hidden text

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
by hand rather than importing them — those modules pull in image files and JSX that
mean nothing in the Node process rendering the PDF. So if
you change your role, add a project, or add a skill, update `tools/resume.html`
too. If you remove the PDF, set `resumeUrl` to `undefined` in `identity.ts` or
the site will offer a download that 404s.

## Deploying

Hosted on **Netlify**. `netlify.toml` carries the build command, publish
directory, security headers, and cache policy, so there are no environment
variables to set. Assets under `/assets` are content-hashed and cached for a year
as `immutable`; `index.html` and the unhashed files in `public/` revalidate so a
new bundle or resume is picked up at once.

**One dashboard setting is required**, and only one: Forms → Usage and
configuration → **Form detection**, then a redeploy. Without it the contact form
posts into a 404. Add your address under Forms → Settings → Form notifications to
receive submissions by email. See [The contact form](#the-contact-form).

`.github/workflows/ci.yml` runs `npm run lint` and `npm run build` (which
typechecks first) on every push to `main` and every pull request, so a type
error or lint failure is caught before it reaches a deploy.

The output is a plain static bundle, so any static host works if you are not on
Netlify. Anything in `public/` is copied verbatim into `dist/` whether or not a
page references it — check it before adding files there.
