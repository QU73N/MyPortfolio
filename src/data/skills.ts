import type { TechId } from '../components/TechIcon'

export type SkillCategory = 'frontend' | 'backend' | 'database' | 'tooling' | 'familiar'

export type Skill = {
  id: TechId
  name: string
  category: SkillCategory
}

/**
 * Icons come from `TechIcon`, keyed by `id` — there is no per-skill image path to
 * keep in sync, and no way to accidentally point two different technologies at the
 * same logo (the previous version showed the React logo for Figma and an API glyph
 * for AWS, which actively misled the reader).
 */
export const skills: readonly Skill[] = [
  // Frontend
  { id: 'react', name: 'React', category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', category: 'frontend' },
  { id: 'javascript', name: 'JavaScript', category: 'frontend' },
  { id: 'html', name: 'HTML & CSS', category: 'frontend' },

  // Backend
  { id: 'node', name: 'Node.js', category: 'backend' },
  { id: 'express', name: 'Express', category: 'backend' },
  { id: 'java', name: 'Java', category: 'backend' },
  { id: 'rest', name: 'REST APIs', category: 'backend' },

  // Database
  { id: 'postgres', name: 'PostgreSQL', category: 'database' },
  { id: 'mysql', name: 'MySQL', category: 'database' },
  { id: 'mongodb', name: 'MongoDB', category: 'database' },

  // Tooling
  { id: 'git', name: 'Git', category: 'tooling' },
  { id: 'github', name: 'GitHub', category: 'tooling' },
  { id: 'vercel', name: 'Vercel', category: 'tooling' },

  // Familiar with
  { id: 'figma', name: 'Figma', category: 'familiar' },
  { id: 'aws', name: 'AWS', category: 'familiar' },
  { id: 'firebase', name: 'Firebase', category: 'familiar' },
] as const

export type SkillFilter = { id: SkillCategory | 'all'; label: string }

export const skillFilters: readonly SkillFilter[] = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'database', label: 'Database' },
  { id: 'tooling', label: 'Tooling' },
  { id: 'familiar', label: 'Familiar with' },
] as const

/** Short caption under the filter row, so every filtered view still explains itself. */
export const categoryBlurb: Record<SkillCategory | 'all', string> = {
  all: 'The full stack I reach for, grouped by where it lives.',
  frontend: 'Interfaces, state, and everything the user actually touches.',
  backend: 'Services, business logic, and the APIs that tie them together.',
  database: 'Modelling data and keeping queries honest.',
  tooling: 'Version control, review, and getting work in front of people.',
  familiar: 'Used on real work, still deepening.',
}

/** Card sub-label, so the unfiltered grid still communicates grouping. */
export const categoryLabel: Record<SkillCategory, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  tooling: 'Tooling',
  familiar: 'Familiar',
}
