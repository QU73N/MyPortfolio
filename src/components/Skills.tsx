import { useMemo, useState } from 'react'
import {
  categoryBlurb,
  categoryLabel,
  skillFilters,
  skills,
  type SkillCategory,
} from '../data/skills'
import Reveal from './Reveal'
import TechIcon from './TechIcon'
import '../style/Skills.css'

type Filter = SkillCategory | 'all'

function Skills() {
  const [filter, setFilter] = useState<Filter>('all')

  const visible = useMemo(
    () => (filter === 'all' ? skills : skills.filter((skill) => skill.category === filter)),
    [filter],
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

        <Reveal delay={80}>
          {/*
            Buttons with `aria-pressed` rather than a tablist: these filter a grid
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

        {/* Announces the result of filtering without reading out every card. */}
        <p className="srOnly" role="status">
          Showing {visible.length} of {skills.length} skills
        </p>

        <ul className="skillsGrid">
          {visible.map((skill, index) => (
            <Reveal
              as="li"
              key={skill.id}
              className="skillCard"
              /* Capped so a long list never leaves the last card waiting a second
                 and a half after it is already on screen. */
              delay={Math.min(index * 35, 320)}
            >
              <TechIcon id={skill.id} size={26} />
              <span className="skillName">{skill.name}</span>
              <span className="skillCategory">{categoryLabel[skill.category]}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Skills
