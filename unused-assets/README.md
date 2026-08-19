Nothing here is referenced by the application.

These files were shipped by the original scaffold or replaced during the redesign:

- `src-assets/*.png` — the ten 24×24 technology logos. Replaced by
  `src/components/TechIcon.tsx`, which draws the same marks as inline SVG so they
  stay sharp on high-DPI screens and carry their own brand colour.
- `src-assets/light-mode.png`, `src-assets/crescent-moon(1).png` — replaced by the
  `sun` / `moon` entries in `src/components/Icon.tsx`.
- `src-assets/hero.png`, `src-assets/meycauyan2019.jpg` — unused imagery.
- `public/ace.svg` (327 KB), `public/icons.svg`, `public/github.png`,
  `public/external-link.png`, `public/vite.svg` — anything in `public/` is copied
  verbatim into `dist/`, so these were being deployed on every build despite no
  page referencing them.

They were moved rather than deleted because this project is not under version
control, so a delete would not be recoverable. Once you are happy with the site,
delete this whole directory — it is outside `src/` and `public/`, so it is already
excluded from the bundle and the build output either way.
