import { projects, type CaseStudy, type Project } from '../data/projects'
import Icon from './Icon'
import Picture from './Picture'
import Reveal from './Reveal'
import '../style/Projects.css'

/**
 * Host for the mock browser bar. Derived from the link rather than stored, so the
 * label can never drift out of sync with where the button actually goes.
 */
function hostOf(project: Project) {
  return new URL(project.live ?? project.github).host
}

/**
 * The long-form write-up, collapsed behind a native `<details>`.
 *
 * `<details>`/`<summary>` rather than a `useState` toggle: the browser already gives
 * this the correct role, the correct `aria-expanded`, Enter and Space handling, and
 * in-page find-on-page expansion — all of which a hand-rolled button would have to
 * reimplement and would get subtly wrong. It also means the content is present and
 * openable even if the JavaScript never runs.
 *
 * Every optional field is guarded, so an absent one renders no heading rather than
 * an empty one. See the note at the foot of `data/projects.ts`.
 */
function CaseStudyDetails({ study, title }: { study: CaseStudy; title: string }) {
  return (
    <details className="caseStudy">
      <summary className="caseToggle">
        {/*
          The flex layout is on an inner span rather than the <summary> itself.
          `display: flex` on a summary element has a history of breaking the
          disclosure toggle outright in WebKit, and there is nothing to gain by
          finding out which versions still do.

          The label names the project, so an assistive-tech user listing the page's
          controls can tell two "Read the case study" toggles apart.
        */}
        <span className="caseToggleInner">
          Read the case study<span className="srOnly"> for {title}</span>
          <Icon name="chevronDown" size={16} className="caseChevron" />
        </span>
      </summary>

      <div className="caseBody">
        {/* h4: the card's own title is the h3 above it. */}
        <h4 className="caseHeading">The problem</h4>
        <p className="caseText">{study.problem}</p>

        <h4 className="caseHeading">Decisions</h4>
        <ul className="caseDecisions">
          {study.decisions.map((decision) => (
            <li key={decision.title}>
              <p className="caseDecisionTitle">{decision.title}</p>
              <p className="caseText">{decision.detail}</p>
            </li>
          ))}
        </ul>

        {study.challenge && (
          <>
            <h4 className="caseHeading">The hard part</h4>
            <p className="caseText">{study.challenge}</p>
          </>
        )}

        {study.outcomes && study.outcomes.length > 0 && (
          <>
            <h4 className="caseHeading">Results</h4>
            <ul className="caseOutcomes">
              {study.outcomes.map((outcome) => (
                <li key={outcome}>
                  <Icon name="check" size={15} className="caseCheck" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  )
}

function Projects() {
  return (
    <section className="projects section" id="projects" aria-labelledby="projectsHeading">
      <div className="container">
        <Reveal className="sectionHead" data-align="center">
          <p className="eyebrow">Selected work</p>
          <h2 className="sectionTitle" id="projectsHeading">
            Featured <em>projects</em>
          </h2>
          <p className="sectionLede">
            A short, honest selection &mdash; the projects that taught me the most about
            building software people actually use.
          </p>
        </Reveal>

        <ul className="projectsGrid">
          {projects.map((project, index) => (
            <Reveal
              as="li"
              key={project.id}
              className="projectCard"
              delay={index * 110}
              data-featured={project.featured || undefined}
            >
              <div className="projectMedia">
                {/*
                  A mock browser frame rather than a bare bleed image. The two
                  screenshots have very different ratios (2.32:1 and 1.58:1), so
                  any single crop mangles one of them — framing them lets each
                  render at its own intrinsic size with the leftover space
                  reading as deliberate matting.
                */}
                <div className="projectFrame">
                  <div className="projectChrome" aria-hidden="true">
                    <span className="chromeDots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="chromeUrl">{hostOf(project)}</span>
                  </div>
                  <Picture
                    source={project.image}
                    alt={`${project.title} interface`}
                    className="projectImage"
                  />
                </div>
                <p className="projectYear" aria-hidden="true">
                  {project.year}
                </p>
              </div>

              <div className="projectBody">
                <div className="projectHeading">
                  <h3 className="projectTitle">{project.title}</h3>
                  {project.featured && (
                    <span className="pill" data-tone="accent">
                      Featured
                    </span>
                  )}
                </div>

                <p className="projectSummary">{project.summary}</p>
                <p className="projectDescription">{project.description}</p>

                <ul className="projectTags" aria-label={`${project.title} tech stack`}>
                  {project.tags.map((tag) => (
                    <li className="pill" data-tone="mono" key={tag}>
                      {tag}
                    </li>
                  ))}
                </ul>

                {project.caseStudy && (
                  <CaseStudyDetails study={project.caseStudy} title={project.title} />
                )}

                <div className="projectLinks">
                  {/*
                    Each label names the project, not just "GitHub" — a screen
                    reader user pulling up a list of links needs to tell two
                    "GitHub" entries apart.
                  */}
                  <a
                    href={project.github}
                    className="btn"
                    data-variant="secondary"
                    data-size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} source code on GitHub`}
                  >
                    <Icon name="github" size={17} />
                    Code
                  </a>

                  {project.live && (
                    <a
                      href={project.live}
                      className="btn"
                      data-variant="primary"
                      data-size="sm"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} live site`}
                    >
                      Live demo
                      <Icon
                        name="arrowUpRight"
                        size={17}
                        className="btnIcon"
                        data-nudge="right"
                      />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal className="projectsFooter" delay={160}>
          <p>More work in progress &mdash; the rest lives on GitHub.</p>
          <a
            href="https://github.com/QU73N?tab=repositories"
            className="btn"
            data-variant="secondary"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="github" size={18} />
            Browse all repositories
            <Icon name="arrowUpRight" size={16} className="btnIcon" data-nudge="right" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export default Projects
