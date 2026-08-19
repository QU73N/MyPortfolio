import { useMemo, useState } from 'react'
import {
  categoryBlurb,
  categoryLabel,
  categoryOrder,
  skillFilters,
  skills,
  type SkillCategory,
} from '../data/skills'
import Reveal from './Reveal'
import SkillGlobe from './SkillGlobe'
import '../style/Skills.css'

type Filter = SkillCategory | 'all'

/**
 * Skills: the filter row, the globe, and a typographic index of the real list.
 *
 * ── Why there is no card grid any more ─────────────────────────────────────
 * This section used to be seventeen bordered glass cards, each with a logo tile,
 * a name, and a category caption. It read as filler — a uniform grid of boxes
 * that took a full screen to say what a single line of text says — and it made
 * the globe above it look like decoration bolted onto a list.
 *
 * The index below is the same seventeen skills as running text, grouped by
 * category behind a monospace label. It is denser, it is scannable in one pass,
 * and it stays *real content*: selectable, findable with the browser's find, and
 * announced properly as a definition list. Which matters, because the globe is
 * `aria-hidden` and cannot be the only place these names exist — see the
 * accessibility note in `SkillGlobe`.
 */
function Skills() {
  const [filter, setFilter] = useState<Filter>('all')

  /**
   * The index rows for the active filter.
   *
   * Under a filter this drops to a single row rather than dimming the rest: the
   * globe is already doing the "everything is still here, just quieter" gesture,
   * and having the text do it too left the reader unsure which state was live.
   */
  const groups = useMemo(
    () =>
      categoryOrder
        .filter((category) => filter === 'all' || category === filter)
        .map((category) => ({
          category,
          names: skills
            .filter((skill) => skill.category === category)
            .map((skill) => skill.name),
        })),
    [filter],
  )

  const shown = useMemo(
    () => groups.reduce((total, group) => total + group.names.length, 0),
    [groups],
  )

  return (
    <section className="skills section" id="skills" aria-labelledby="skillsHeading">
      <div className="container">
        <Reveal className="sectionHead" data-align="center">
          <p className="eyebrow">Toolkit</p>
          <h2 className="sectionTitle" id="skillsHeading">
            Skills &amp; <em>tech stack</em>
          </h2>
          <p className="sectionLede">{categoryBlurb[filter]}</p>
        </Reveal>

        <Reveal delay={60}>
          {/*
            Buttons with `aria-pressed` rather than a tablist: these filter a list
            in place, they do not swap panels, and mislabelling them as tabs makes
            a screen reader promise arrow-key navigation that does not exist.
          */}
          <div className="skillFilters" role="group" aria-label="Filter skills by category">
            {skillFilters.map((option) => (
              <button
                key={option.id}
                type="button"
                className="filterChip"
                data-active={filter === option.id || undefined}
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Reveal>

        {/*
          Below the controls, not above them: the globe reacts to the active chip,
          and the thing that responds should be in the direction the eye is already
          travelling after a click. It renders no information of its own — the
          index underneath is the skills list, this is a picture of it.
        */}
        <Reveal delay={90}>
          <SkillGlobe filter={filter} />
        </Reveal>

        {/* Announces the result of filtering without reading out every name. */}
        <p className="srOnly" role="status">
          Showing {shown} of {skills.length} skills
        </p>

        {/*
          A definition list, because that is exactly what it is: a term (the
          category) and its description (the technologies in it). A screen reader
          announces the pairing, which a pile of <div>s would not.
        */}
        <Reveal as="dl" className="skillIndex" delay={120}>
          {groups.map((group) => (
            <div className="skillIndexRow" key={group.category}>
              <dt className="skillIndexLabel">{categoryLabel[group.category]}</dt>
              <dd className="skillIndexNames">
                {/*
                  Inline spans in normal text flow, not flex children: these should
                  wrap like a sentence, with the separator riding along in the
                  text. A flex row with `gap` would break them into a chip strip,
                  which is the box grid this replaced wearing a different hat.
                */}
                {group.names.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

export default Skills
