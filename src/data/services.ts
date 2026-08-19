import type { IconName } from '../components/Icon'
import type { TechId } from './techMarks'

/**
 * What a client or an employer can actually hire this for.
 *
 * The site had proof (projects) and capability (skills) but never named the offer,
 * which left every visitor to infer it. These four entries are that offer, written
 * as deliverables rather than adjectives: "a schema designed before the first
 * screen" is checkable, "passionate about clean code" is not.
 *
 * Two rules this file is held to:
 *
 * 1. **Nothing outside the stack.** Every service is buildable with what
 *    `data/skills.ts` claims. No mobile apps, no infrastructure work, no
 *    "AI integration" — offering work you cannot do is how a good first call
 *    becomes a bad second one.
 * 2. **Ranges, never quotes.** `timeline` is an honest span for scoped work.
 *    Money is not mentioned anywhere on the site on purpose: a price with no scope
 *    attached is either an anchor you regret or a filter that removes the good
 *    enquiries along with the bad.
 */

export type Service = {
  id: string
  title: string
  /** One-line promise, in the client's terms rather than the stack's. */
  summary: string
  /** What lands in their hands. Concrete enough to be checked off. */
  deliverables: readonly string[]
  /**
   * Technologies, keyed to `techMarks` — so the brand marks are the same ones the
   * skills grid uses and there is no second set of logos to keep in step.
   */
  stack: readonly TechId[]
  icon: IconName
  /** Typical span for scoped work, not a commitment on unscoped work. */
  timeline: string
}

export const services: readonly Service[] = [
  {
    id: 'product',
    title: 'Full-stack web apps',
    summary: 'A working product, from the data model through to the deployed URL.',
    deliverables: [
      'A schema and API agreed before the first screen is built',
      'React and TypeScript front end, typed against the same contract',
      'Responsive and keyboard-accessible from the first commit, not as a later pass',
      'Deployed, with a repository and a README someone else could pick up',
    ],
    stack: ['react', 'typescript', 'node', 'postgres'],
    icon: 'layers',
    timeline: '2–5 weeks',
  },
  {
    id: 'frontend',
    title: 'Front end for an existing API',
    summary: 'You already have the backend. I build the part people actually use.',
    deliverables: [
      'Interface built against your endpoints as they are — no rewrite required',
      'A real loading, empty, and error state for every request that can fail',
      'Tested on a phone and on a throttled connection, not only on a desktop',
      'Colour, spacing, and type as design tokens, so a rebrand is one file',
    ],
    stack: ['react', 'typescript', 'rest'],
    icon: 'plug',
    timeline: '1–3 weeks',
  },
  {
    id: 'performance',
    title: 'Performance & accessibility pass',
    summary: 'An existing site measured first, then made faster and easier to use.',
    deliverables: [
      'Before and after numbers — Lighthouse and Core Web Vitals, not impressions',
      'Image formats, bundle size, and render-blocking requests addressed',
      'Keyboard order, focus visibility, and colour contrast brought to WCAG AA',
      'A written changelog of what moved and why, so the wins outlast the invoice',
    ],
    stack: ['html', 'javascript', 'typescript'],
    icon: 'gauge',
    timeline: '3 days – 2 weeks',
  },
  {
    id: 'tools',
    title: 'Internal tools & dashboards',
    summary: 'The spreadsheet currently holding a process together, rebuilt as software.',
    deliverables: [
      'Create, edit, search, and filter over your real records',
      'Roles, so not everyone on the team can edit everything',
      'CSV import and export, because the spreadsheet never fully dies',
      'Hosted somewhere you own, with your data in your database',
    ],
    stack: ['react', 'node', 'express', 'postgres'],
    icon: 'grid',
    timeline: '2–4 weeks',
  },
] as const

export type ProcessStep = { title: string; detail: string }

/**
 * How the work runs.
 *
 * Included because it is the part that reassures someone who has been burned
 * before — the risk they are pricing is not "can this person write React", it is
 * "will this person disappear at 70% done". Each step answers that.
 */
export const processSteps: readonly ProcessStep[] = [
  {
    title: 'Scope',
    detail:
      'A call, then a written list of what is in and what is explicitly out. Anything discovered later is a change, priced as one, not a surprise.',
  },
  {
    title: 'Data model first',
    detail:
      'Screens are cheap to change and schemas are not, so the schema goes first. Getting this backwards is what turns week three into a migration.',
  },
  {
    title: 'Vertical slices',
    detail:
      'One feature working end to end and deployed before the next one starts. You see something real every week rather than a demo at the end.',
  },
  {
    title: 'Handover',
    detail:
      'Repository, README, and a walkthrough of how it runs and how to deploy it. Nothing about the project should live only in my head.',
  },
] as const
