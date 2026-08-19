/**
 * Identity metadata, with no imports of its own.
 *
 * This module exists so that **both** the React app and `vite.config.ts` can read
 * the same values. `config/site.ts` cannot be imported by the Vite config: it
 * pulls in `data/projects.ts`, which imports image files, and an image import is
 * meaningless in the Node process that evaluates the config.
 *
 * Keeping this file free of asset imports is therefore load-bearing, not
 * stylistic. Do not import anything into it.
 *
 * Everything here is injected into `index.html` at build time (see the
 * `siteMetadata()` plugin in `vite.config.ts`), which is what stopped the URL
 * from being written out by hand in five places — the previous version had the
 * canonical tag, `og:url`, `og:image`, `twitter:image`, and the JSON-LD all
 * pointing at a domain the site was no longer served from.
 */

export const site = {
  name: 'Ace Morgado',
  shortName: 'Ace',
  role: 'Full Stack Developer',
  tagline: 'Building ideas into experiences that work, scale, and feel real.',
  location: 'Valenzuela City, Philippines',
  /** City on its own, for the tight hero badge where the full string does not fit. */
  locationShort: 'Valenzuela City',
  addressLocality: 'Valenzuela City',
  addressCountry: 'PH',
  timeZone: 'Asia/Manila',
  timeZoneLabel: 'UTC+8 · Philippine Time',

  /**
   * Canonical origin, without a trailing slash.
   *
   * The single source of truth for every absolute URL on the site: the canonical
   * link, the Open Graph and Twitter tags, the JSON-LD, `robots.txt`, and
   * `sitemap.xml` are all derived from it at build time.
   */
  url: 'https://acemorgado.netlify.app',

  /**
   * Used by the contact card's mailto link, the copy-to-clipboard button, the
   * `socials` entry below, and the resume.
   */
  email: 'morgadoace3@gmail.com',

  /**
   * Path to the downloadable resume, or `undefined` to hide every download
   * control on the site.
   *
   * Gated the same way `availableForWork` and `project.live` are: the button is
   * rendered only when there is something for it to point at, so this can never
   * become a link to a missing file. Regenerate with `./tools/build-resume.sh`.
   */
  resumeUrl: '/resume.pdf' as string | undefined,

  /** Shown as a status pill in the hero. Set to false when you stop looking. */
  availableForWork: true,
  availabilityLabel: 'Open to internships & freelance',
} as const

/**
 * Search-engine and social-preview copy.
 *
 * Distinct from `site.tagline`: the tagline is the line a human reads in the
 * hero, this is the sentence a search result shows someone who has never heard
 * of you and needs the who/what/where in one go.
 */
export const seo = {
  description:
    'Ace Morgado is a full stack developer and student based in Valenzuela City, Philippines, building web applications with React, TypeScript, and Node.js.',

  /**
   * Feeds the JSON-LD `knowsAbout` array.
   *
   * Deliberately hand-written rather than derived from `data/skills.ts`: that
   * module reaches `data/techMarks`, which is JSX, and this file must stay clear
   * of anything Node cannot load. Keep it to the handful of technologies worth
   * claiming to a crawler — it is not meant to mirror the whole skills grid.
   */
  knowsAbout: [
    'React',
    'TypeScript',
    'Node.js',
    'PostgreSQL',
    'Java',
    'REST APIs',
  ],
} as const

export type SocialLink = {
  id: string
  label: string
  /** Human-readable handle rendered next to the icon on the contact card. */
  handle: string
  href: string
  icon: 'github' | 'mail' | 'linkedin'
}

/**
 * Lives here rather than in `site.ts` so the build can derive the JSON-LD
 * `sameAs` array from it. Previously the GitHub URL was written out in both
 * places and only one of them was ever updated.
 */
export const socials: readonly SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@QU73N',
    href: 'https://github.com/QU73N',
    icon: 'github',
  },
  {
    id: 'email',
    label: 'Email',
    handle: site.email,
    href: `mailto:${site.email}`,
    icon: 'mail',
  },
] as const
