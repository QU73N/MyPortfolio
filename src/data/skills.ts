import type { TechId } from './techMarks'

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
  { id: 'expo', name: 'Expo', category: 'frontend' },
  { id: 'nativewind', name: 'NativeWind', category: 'frontend' },

  // Backend
  { id: 'node', name: 'Node.js', category: 'backend' },
  { id: 'express', name: 'Express', category: 'backend' },
  { id: 'java', name: 'Java', category: 'backend' },
  { id: 'csharp', name: 'C#', category: 'backend' },
  { id: 'rest', name: 'REST APIs', category: 'backend' },
  { id: 'clerk', name: 'Clerk', category: 'backend' },

  // Database
  { id: 'postgres', name: 'PostgreSQL', category: 'database' },
  { id: 'mysql', name: 'MySQL', category: 'database' },
  { id: 'mongodb', name: 'MongoDB', category: 'database' },

  // Tooling
  { id: 'git', name: 'Git', category: 'tooling' },
  { id: 'github', name: 'GitHub', category: 'tooling' },
  { id: 'vercel', name: 'Vercel', category: 'tooling' },
  { id: 'coderabbit', name: 'CodeRabbit', category: 'tooling' },

  // Familiar with
  { id: 'figma', name: 'Figma', category: 'familiar' },
  { id: 'aws', name: 'AWS', category: 'familiar' },
  { id: 'firebase', name: 'Firebase', category: 'familiar' },
] as const

/**
 * Display order for the filter chips and for the grouped index under the globe.
 *
 * The single ordered list of categories. `skillFilters` is derived from it below
 * rather than written out again, because the previous shape — a hand-maintained
 * chip array plus a hand-maintained label record — had two places to add a
 * category and no way to notice you had only done one.
 */
export const categoryOrder: readonly SkillCategory[] = [
  'frontend',
  'backend',
  'database',
  'tooling',
  'familiar',
] as const

/** Row label in the index, and chip label in the filter row. One string for both. */
export const categoryLabel: Record<SkillCategory, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  tooling: 'Tooling',
  familiar: 'Familiar with',
}

export type SkillFilter = { id: SkillCategory | 'all'; label: string }

export const skillFilters: readonly SkillFilter[] = [
  { id: 'all', label: 'All' },
  ...categoryOrder.map((id) => ({ id, label: categoryLabel[id] })),
]

/** Short caption under the section heading, so every filtered view explains itself. */
export const categoryBlurb: Record<SkillCategory | 'all', string> = {
  all: 'The full stack I reach for, grouped by where it lives.',
  frontend: 'Interfaces, state, and everything the user actually touches.',
  backend: 'Services, business logic, and the APIs that tie them together.',
  database: 'Modelling data and keeping queries honest.',
  tooling: 'Version control, review, and getting work in front of people.',
  familiar: 'Used on real work, still deepening.',
}
