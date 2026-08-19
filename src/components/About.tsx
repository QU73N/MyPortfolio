import { useCallback, useEffect, useState } from 'react'
import { education, interests } from '../data/education'
import { site } from '../config/site'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import Icon from './Icon'
import Picture from './Picture'
import Reveal from './Reveal'
import '../style/About.css'

const AUTOPLAY_MS = 5200

const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: site.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
})

const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: site.timeZone,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

/**
 * Live clock in the author's timezone.
 *
 * Split into its own component on purpose: a ticking `useState` inside `About`
 * would re-render the bio, the interest pills, and the whole carousel once a
 * second for a string that nothing else depends on.
 */
function LocalTime() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    // Align the first tick to the next whole second so the display never
    // appears to skip or stutter.
    let interval = 0
    const align = window.setTimeout(
      () => {
        setNow(new Date())
        interval = window.setInterval(() => setNow(new Date()), 1000)
      },
      1000 - (Date.now() % 1000),
    )

    return () => {
      window.clearTimeout(align)
      if (interval) window.clearInterval(interval)
    }
  }, [])

  return (
    <div className="clockCard">
      <span className="monoLabel">Local time</span>
      {/* A clock that announces itself every second is unusable with a screen
          reader, so the live region is explicitly switched off. */}
      <strong aria-live="off">
        <time dateTime={now.toISOString()}>{timeFormat.format(now)}</time>
        <span className="clockSep" aria-hidden="true">
          ·
        </span>
        {dateFormat.format(now)}
      </strong>
    </div>
  )
}

function About() {
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const advance = useCallback(() => {
    setIndex((prev) => (prev + 1) % education.length)
  }, [])

  useEffect(() => {
    // No timer at all when motion is reduced or the visitor is interacting —
    // a card that swaps under the cursor is a usability bug, not a feature.
    if (reducedMotion || paused) return

    const timer = window.setInterval(advance, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [advance, paused, reducedMotion])

  return (
    <section className="about section" id="about" aria-labelledby="aboutHeading">
      <div className="container">
        <Reveal className="sectionHead">
          <p className="eyebrow">About me</p>
          <h2 className="sectionTitle" id="aboutHeading">
            A student developer who ships <em>real things</em>.
          </h2>
        </Reveal>

        <div className="aboutGrid">
          <Reveal className="aboutCopy" delay={80}>
            <p className="aboutLede">
              I build practical, meaningful digital experiences, and I&rsquo;m continuously
              deepening my skills across both front-end and back-end development.
            </p>
            <p className="aboutBody">
              I&rsquo;m a student at PLV, based in the Philippines, where I learn and improve
              through real projects and everyday problem-solving. I care about the parts
              people never see &mdash; sensible data models, honest error states, interfaces
              that still work on a bad connection.
            </p>

            <dl className="aboutFacts">
              <div className="aboutFact">
                <dt className="monoLabel">Education</dt>
                <dd>PLV &middot; STI College Meycauayan</dd>
              </div>
              <div className="aboutFact">
                <dt className="monoLabel">Location</dt>
                <dd>{site.location}</dd>
              </div>
              <div className="aboutFact">
                <dt className="monoLabel">Time zone</dt>
                <dd>{site.timeZoneLabel}</dd>
              </div>
            </dl>

            <LocalTime />

            <div className="interestBlock">
              <p className="monoLabel" id="interestsLabel">
                Outside the editor
              </p>
              <ul className="interestList" aria-labelledby="interestsLabel">
                {interests.map((interest) => (
                  <li className="pill" key={interest}>
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="educationPanel" delay={160}>
            <div
              className="cardStack"
              aria-roledescription="carousel"
              aria-label="Schools attended"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocusCapture={() => setPaused(true)}
              onBlurCapture={() => setPaused(false)}
            >
              {education.map((school, slideIndex) => {
                const offset = (slideIndex - index + education.length) % education.length
                return (
                  <article
                    key={school.id}
                    className="stackCard"
                    data-position={offset === 0 ? 'active' : offset === 1 ? 'next' : 'rest'}
                    /* Off-screen slides are hidden from assistive tech and taken
                       out of the tab order, so a keyboard user never lands on a
                       card they cannot see. */
                    aria-hidden={offset !== 0 || undefined}
                    inert={offset !== 0 || undefined}
                  >
                    <Picture
                      source={school.image}
                      alt={`${school.fullName} campus`}
                      className="stackImage"
                    />
                    <div className="stackOverlay">
                      <p className="stackPeriod">{school.period}</p>
                      <h3 className="stackName">{school.name}</h3>
                      <p className="stackFullName">{school.fullName}</p>
                      <p className="stackDetail">{school.detail}</p>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="stackControls">
              <ul className="stackDots">
                {education.map((school, dotIndex) => (
                  <li key={school.id}>
                    <button
                      type="button"
                      className="stackDot"
                      data-active={dotIndex === index || undefined}
                      aria-label={`Show ${school.fullName}`}
                      aria-current={dotIndex === index ? 'true' : undefined}
                      onClick={() => setIndex(dotIndex)}
                    />
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="btn"
                data-variant="ghost"
                data-size="sm"
                onClick={advance}
              >
                Next
                <Icon name="arrowRight" size={16} className="btnIcon" data-nudge="right" />
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default About
