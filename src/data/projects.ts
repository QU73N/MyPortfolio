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
  /**
   * ⚠️ VERIFY THESE — inferred from the repos, not confirmed. Same for `year`.
   * Recruiters read these first, so make sure they match what you actually used.
   */
  tags: readonly string[]
  /** Every format worth shipping, plus the fallback's real intrinsic size. */
  image: ImageSource
  github: string
  live?: string
  /** Renders a "Featured" pill and enlarges the title. */
  featured?: boolean
  year: string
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
  },
  {
    id: 'streamvault',
    title: 'StreamVault',
    summary: 'A media library that streams without the account wall.',
    description:
      'A video streaming platform built around fast, high-quality delivery and a media library that stays organised as it grows — deliberately friction-free, with no sign-up required to watch.',
    tags: ['React', 'Node.js', 'Express', 'Video streaming'],
    image: {
      src: streamVaultPng,
      width: 829,
      height: 524,
    },
    github: 'https://github.com/QU73N/streamvault',
    live: 'https://streamvault-gamma.vercel.app',
    year: '2026',
  },
] as const
