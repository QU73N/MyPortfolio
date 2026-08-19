/**
 * Single source of truth for everything personal.
 *
 * Every component reads from here — nothing about "Ace" is hardcoded in JSX.
 * Change a value once and it propagates to the nav, hero, contact card, footer,
 * document metadata, and the JSON-LD structured data.
 *
 * The identity values themselves live in `config/identity.ts` and are re-exported
 * below, so components keep importing from one place. The split exists because
 * `vite.config.ts` needs those values to inject them into `index.html` at build
 * time, and this module cannot be loaded in Node: the derived `heroStats` below
 * reach into `data/`, which imports image files.
 */

import { education } from '../data/education'
import { projects } from '../data/projects'
import { skills } from '../data/skills'

export { seo, site, socials } from './identity'
export type { SocialLink } from './identity'

/** Rotating roles for the hero typewriter. Falls back to `roles[0]` when the visitor prefers reduced motion. */
export const roles = [
  'Full Stack Developer',
  'UI/UX Enthusiast',
  'Problem Solver',
  'Student Developer',
] as const

export type NavItem = { id: string; label: string }

/**
 * Drives the desktop nav, the mobile sheet, and the scroll-spy observer.
 * Each `id` must match a section element `id` in the DOM.
 */
export const navItems: readonly NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
] as const

/** Compact credibility strip under the hero CTAs. */
export const heroStats: readonly { value: string; label: string }[] = [
  /* Derived, not typed in — the counts cannot drift out of step with the grids
     they describe, which is exactly how "3 projects" survives on a page that
     shows five. */
  {
    value: String(projects.length),
    label: projects.length === 1 ? 'Shipped project' : 'Shipped projects',
  },
  { value: `${skills.length}`, label: 'Technologies' },
  /* Deliberately not a course name or year level: `education.ts` records the
     school and that it is in progress, and nothing more than that is known. */
  { value: education[0]?.name ?? 'PLV', label: 'Currently studying' },
] as const
