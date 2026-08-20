import type { ReactNode } from 'react'

/**
 * Brand marks for the skills grid, as inline SVG.
 *
 * These replace the ten 24×24 PNGs that used to live in `src/assets`. Those were
 * being rendered at 28 CSS px — 56 device px on a 2× screen — so every one of
 * them was upscaled well past its native size and looked soft. Worse, several
 * (Vercel, Git, the database glyphs) are dark artwork on transparency, which made
 * them effectively invisible against a dark surface.
 *
 * Inline SVG fixes all of it at once: resolution-independent, one fewer request
 * each, and each mark carries its own brand colour so the grid reads as a set of
 * real technologies rather than a column of grey squares.
 *
 * Where a logo is genuinely too intricate to reproduce faithfully from geometry
 * (PostgreSQL's elephant, MySQL's dolphin, the AWS wordmark), this renders a
 * brand-coloured monogram instead. A recognisable monogram is honest; a bad
 * freehand approximation of a trademark is not.
 *
 * ── Why this is data and not part of `TechIcon` ──────────────────────────────
 * The table lived inside the component until it needed a second consumer:
 * `SkillGlobe` paints to a canvas and needs the raw colour without the artwork.
 * A module that exports both a component and a value defeats fast refresh — an
 * edit anywhere in it forces a full reload instead of a hot swap — so the table
 * and its accessor live here and `TechIcon` is left as a pure component.
 */

export type TechId =
  | 'aws'
  | 'clerk'
  | 'coderabbit'
  | 'csharp'
  | 'express'
  | 'expo'
  | 'figma'
  | 'firebase'
  | 'git'
  | 'github'
  | 'html'
  | 'java'
  | 'javascript'
  | 'mongodb'
  | 'mysql'
  | 'nativewind'
  | 'node'
  | 'postgres'
  | 'react'
  | 'rest'
  | 'typescript'
  | 'vercel'

export type Mark = {
  /** Brand colour, applied to the tile and inherited by the artwork. */
  color: string
  /** Artwork drawn in a 24×24 viewBox, or a monogram string. */
  art: ReactNode | { mono: string }
}

/** Rounded-square logos (TypeScript, JavaScript) share this shell. */
const squareMark = (label: string) => (
  <>
    <rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="currentColor" />
    <text
      x="12"
      y="17"
      textAnchor="middle"
      fontSize="10.5"
      fontWeight="700"
      fill="#fff"
      stroke="none"
      fontFamily="var(--font-sans)"
    >
      {label}
    </text>
  </>
)

export const marks: Record<TechId, Mark> = {
  react: {
    color: '#61DAFB',
    art: (
      <g stroke="currentColor" strokeWidth="1.3" fill="none">
        <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="10" ry="3.9" />
        <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(120 12 12)" />
      </g>
    ),
  },

  typescript: { color: '#3178C6', art: squareMark('TS') },
  javascript: { color: '#F7DF1E', art: squareMark('JS') },

  // Black wordmark on white in Expo's own branding — treated like Vercel and
  // GitHub above, whose marks are also dark artwork that would vanish against
  // this dark surface.
  expo: { color: '#E8E8ED', art: { mono: 'Exp' } },
  nativewind: { color: '#38BDF8', art: { mono: 'NW' } },

  html: {
    color: '#E34F26',
    art: (
      <g fill="currentColor" stroke="none">
        <path d="M3.2 2h17.6l-1.6 18L12 22.2 4.8 20 3.2 2Z" opacity="0.32" />
        <path d="M12 5.2h5.9l-.2 2.3H12v2.3h5.5l-.6 6.7-4.9 1.4-4.9-1.4-.3-3.2h2.3l.14 1.5 2.76.8 2.76-.8.2-2.5H6.7L6.1 5.2H12Z" />
      </g>
    ),
  },

  node: {
    color: '#5FA04E',
    art: (
      <g stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round">
        <path d="M12 1.9 21 7v10l-9 5.1L3 17V7l9-5.1Z" />
        <path
          d="M9.4 14.6c0 1 .9 1.6 2.4 1.6 1.4 0 2.3-.5 2.3-1.5 0-.9-.6-1.2-2-1.5-1.6-.3-2.4-.7-2.4-1.8 0-1 .9-1.6 2.2-1.6 1.3 0 2.2.6 2.2 1.5"
          strokeWidth="1.25"
        />
      </g>
    ),
  },

  express: { color: '#9CA3AF', art: { mono: 'ex' } },

  java: {
    color: '#F89820',
    art: (
      <g stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round">
        {/* Cup and saucer */}
        <path d="M6.2 12h9.1v3.6a3.1 3.1 0 0 1-3.1 3.1H9.3a3.1 3.1 0 0 1-3.1-3.1V12Z" />
        <path d="M15.4 12.8h1.2a1.7 1.7 0 0 1 0 3.4h-1.2" />
        <path d="M4.8 20.9h11.9" />
        {/* Steam */}
        <path d="M10.2 9.4c-1.5-1.4 1.6-2.1.4-3.6M13.4 9.4c-1.6-1.6 2-2.4.5-4.4" />
      </g>
    ),
  },

  csharp: { color: '#9B4F96', art: { mono: 'C#' } },
  clerk: { color: '#6C47FF', art: { mono: 'Clk' } },

  rest: {
    color: '#A78BFA',
    art: (
      <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M8.4 4.5C6 4.5 6 8 6 8s0 4-2.4 4C6 12 6 16 6 16s0 3.5 2.4 3.5" />
        <path d="M15.6 4.5c2.4 0 2.4 3.5 2.4 3.5s0 4 2.4 4c-2.4 0-2.4 4-2.4 4s0 3.5-2.4 3.5" />
        <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      </g>
    ),
  },

  // The elephant and the dolphin do not survive being redrawn from memory.
  postgres: { color: '#4169E1', art: { mono: 'PG' } },
  mysql: { color: '#00758F', art: { mono: 'My' } },

  mongodb: {
    color: '#47A248',
    art: (
      <g fill="currentColor" stroke="none">
        <path d="M12 1.6c2.9 3.2 5.4 6.3 5.4 10.1 0 3.6-2.3 6.4-4.6 7.6l-.5-1.1c1.7-1.5 2.6-3.7 2.6-6.4 0-3.1-1.3-6-2.9-8.3v14.7l-.8 1.9-.7-1.9C9 15.9 6.6 13 6.6 9.6c0-3.3 2.4-6.1 5.4-8Z" />
        <path d="M11.6 21.1h.9l-.2 1.3h-.5l-.2-1.3Z" />
      </g>
    ),
  },

  git: {
    color: '#F05032',
    art: (
      <g stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round">
        <path d="M7 6.6v10.8" />
        <circle cx="7" cy="4.4" r="2.1" />
        <circle cx="7" cy="19.6" r="2.1" />
        <circle cx="17" cy="8.4" r="2.1" />
        <path d="M15.2 9.7c-.9 2.4-3.4 3.1-6.4 3.6" />
      </g>
    ),
  },

  github: {
    color: '#E8E8ED',
    art: (
      <path
        fill="currentColor"
        stroke="none"
        d="M12 1.5A10.5 10.5 0 0 0 1.5 12c0 4.64 3.01 8.57 7.18 9.96.53.1.72-.23.72-.5v-1.96c-2.92.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.05.08 1.6 1.08 1.6 1.08.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.34.1-2.78 0 0 .88-.28 2.89 1.08a10 10 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.57 1.44.21 2.51.11 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.32.72.96.72 1.94v2.87c0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z"
      />
    ),
  },

  vercel: {
    color: '#E8E8ED',
    art: <path d="M12 2.8 22.4 20.9H1.6L12 2.8Z" fill="currentColor" stroke="none" />,
  },

  figma: {
    color: '#F24E1E',
    art: (
      <g stroke="none">
        <path d="M8.6 2h3.4v4.7H8.6a2.35 2.35 0 0 1 0-4.7Z" fill="#F24E1E" />
        <path d="M12 2h3.4a2.35 2.35 0 0 1 0 4.7H12V2Z" fill="#FF7262" />
        <path d="M12 7.1h3.4a2.35 2.35 0 0 1 0 4.7H12V7.1Z" fill="#1ABCFE" />
        <path d="M8.6 7.1H12v4.7H8.6a2.35 2.35 0 0 1 0-4.7Z" fill="#A259FF" />
        <path
          d="M8.6 12.2H12v2.35a2.35 2.35 0 1 1-3.4-2.1v-.25Z"
          fill="#0ACF83"
        />
      </g>
    ),
  },

  firebase: {
    color: '#FFCA28',
    art: (
      <g stroke="none">
        <path d="M4.6 18.3 7.1 2.9c.1-.6.9-.7 1.2-.2l2.5 4.7-6.2 10.9Z" fill="#FFA000" />
        <path
          d="M4.6 18.3 12.6 5.5c.3-.5 1-.4 1.2.1l5.6 12.7-7.4 3.3-7.4-3.3Z"
          fill="#FFCA28"
        />
      </g>
    ),
  },

  aws: { color: '#FF9900', art: { mono: 'aws' } },
  coderabbit: { color: '#FF6B4A', art: { mono: 'CR' } },
}

/**
 * The brand colour for a technology, without its artwork.
 *
 * `SkillGlobe` paints to a canvas, which cannot inherit `currentColor` from a
 * parent tile and has no `color-mix()`. It needs the raw value. Exposing it as an
 * accessor over `marks` rather than as a second exported table means there is
 * still exactly one place a brand colour is written down — a duplicated map is how
 * the globe ends up drawing last season's React blue.
 */
export function techColor(id: TechId): string {
  return marks[id].color
}

