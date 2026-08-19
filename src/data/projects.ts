import type { ImageSource } from '../components/Picture'

import optischedAvif from '../assets/optisched.avif'
import optischedWebp from '../assets/optisched.webp'
import optischedPng from '../assets/optisched.png'

// No AVIF or WebP entry for StreamVault on purpose: it is a flat-colour UI
// screenshot that PNG stores in 10 KB, and both modern encodings came out three
// times larger. `tools/optimize-images.sh` measures this and refuses to emit a
// variant that loses, so importing one here would fail the build.
import streamVaultPng from '../assets/streamvault.png'

export type Project = {
  id: string
  title: string
  /** One-line hook shown under the title. */
  summary: string
  description: string
  /** Tech-stack pills — the first thing a recruiter reads on the card. */
  tags: readonly string[]
  /** Every format worth shipping, plus the fallback's real intrinsic size. */
  image: ImageSource
  github: string
  live?: string
  /** Renders a "Featured" pill and enlarges the title. */
  featured?: boolean
  year: string
  /** Long-form write-up, collapsed behind a disclosure. Omit and nothing renders. */
  caseStudy?: CaseStudy
}

/**
 * The long-form version of a project, revealed on demand.
 *
 * A card answers "what is this"; a case study answers "how does this person
 * think", which is the question an interviewer or a client is actually asking. It
 * is collapsed rather than always-on because those are two different audiences:
 * someone skimming six tabs wants the card, someone deciding whether to reply
 * wants the reasoning.
 *
 * `challenge` and `outcomes` are optional and the component renders nothing at all
 * for an absent field — no empty "Results" heading. That is the point: a section
 * heading with nothing under it reads as an unfinished site, and a made-up number
 * under it is worse than either. See the note at the foot of this file.
 */
export type CaseStudy = {
  /** The situation the project exists to change, stated before any solution. */
  problem: string
  /** The decisions worth defending, and why. The part a reviewer reads for. */
  decisions: readonly { title: string; detail: string }[]
  /** What was genuinely hard. Omit rather than manufacture one. */
  challenge?: string
  /** Measured results only — numbers with a source you could point at. */
  outcomes?: readonly string[]
}

export const projects: readonly Project[] = [
  {
    id: 'optisched',
    title: 'OptiSched',
    summary: 'Scheduling that resolves conflicts before you notice them.',
    description:
      'A web-based scheduling application for building and managing timetables across activities, events, and tasks. Focused on making conflict detection obvious and rescheduling a two-click operation rather than a spreadsheet exercise.',
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    image: {
      avif: optischedAvif,
      webp: optischedWebp,
      src: optischedPng,
      width: 1023,
      height: 441,
    },
    github: 'https://github.com/QU73N/optisched',
    live: 'https://optisched-dev.vercel.app',
    featured: true,
    year: '2026',
    caseStudy: {
      problem:
        'Timetables that mix activities, events, and tasks usually end up in a spreadsheet, where a double-booking is invisible until a person happens to notice it by eye. The cost is not the clash itself — it is that nobody finds out until someone has already been told the wrong time.',
      decisions: [
        {
          title: 'A conflict is a view, not a validation error',
          detail:
            'Clashes are surfaced as something you can see and act on rather than only rejected at save time. Rejecting a save tells you that something is wrong once you have already committed to it; showing the overlap tells you while you still have the context to choose which entry should move.',
        },
        {
          title: 'Rescheduling is a two-click operation',
          detail:
            'Moving an entry acts on the entry directly. The alternative — delete, re-enter, re-check by hand — is exactly the spreadsheet workflow this project exists to replace, so making it a first-class action was the requirement rather than a refinement.',
        },
        {
          title: 'PostgreSQL, because the constraint belongs in the database',
          detail:
            'Overlap is a property of the data, not of the screen that happens to be open. Keeping it in a relational store means a second client, an import, or a future API cannot produce a state the interface would have refused.',
        },
      ],
    },
  },
  {
    id: 'streamvault',
    title: 'StreamVault',
    summary: 'A media library that streams without the account wall.',
    description:
      'A video streaming platform built around fast, high-quality delivery and a media library that stays organised as it grows — deliberately friction-free, with no sign-up required to watch.',
    tags: ['React', 'Node.js', 'Express'],
    image: {
      src: streamVaultPng,
      width: 829,
      height: 524,
    },
    github: 'https://github.com/QU73N/streamvault',
    live: 'https://streamvault-gamma.vercel.app',
    year: '2026',
    caseStudy: {
      problem:
        'Most places you can watch something ask you to create an account first. That is a real cost paid before you know whether the library even has what you came for, and it is paid by everyone — including the people who would have stayed.',
      decisions: [
        {
          title: 'Nothing on the path to playing a video requires an account',
          detail:
            'This is the decision the rest of the project is arranged around, not a setting. Browse and playback cannot depend on knowing who the visitor is, which rules out per-user state anywhere in that path and has to be true from the first commit rather than retrofitted.',
        },
        {
          title: 'The library has to stay organised as it grows',
          detail:
            'A media list is pleasant at twenty items and unusable at two hundred. Treating organisation as a feature of the library itself — rather than leaving it to whoever uploads next — is what decides whether the platform is still usable once it has real content in it.',
        },
        {
          title: 'Express over a framework',
          detail:
            'The server does a small number of things: serve media, list it, and stay out of the way. A thin, explicit routing layer keeps the delivery path short and legible, which matters more than the conveniences a larger framework would add for the endpoints this actually has.',
        },
      ],
    },
  },
] as const

/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  UNFINISHED ON PURPOSE — `challenge` and `outcomes`
 * ─────────────────────────────────────────────────────────────────────────────
 *  Both case studies above are missing two fields, and both are missing them
 *  deliberately rather than by oversight:
 *
 *  • `challenge` — the bug or constraint that cost real time, and what it taught.
 *    This is the single most persuasive paragraph in an engineering case study and
 *    it cannot be written by anyone who was not there. One specific incident beats
 *    a paragraph of adjectives.
 *
 *  • `outcomes` — measured results only. Lighthouse scores, a load time, a number
 *    of users, a time saved per week. Anything you cannot point at a source for
 *    stays out; an unverifiable number is the fastest way to lose a technical
 *    reader who decides to check it.
 *
 *  Add either and it renders; leave them out and the disclosure simply has no such
 *  heading. Nothing is broken by the gap.
 * ─────────────────────────────────────────────────────────────────────────────
 */
