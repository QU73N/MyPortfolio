import { processSteps, services } from '../data/services'
import { site } from '../config/site'
import Icon from './Icon'
import Reveal from './Reveal'
import TechIcon from './TechIcon'
import '../style/Services.css'

/**
 * "What I can build for you."
 *
 * Placed between Projects and Contact deliberately: proof first, offer second,
 * then the way to act on it. Leading with the offer asks someone to care about
 * the terms before they have any reason to trust the work.
 *
 * The availability line is gated on `site.availableForWork`, the same flag the
 * hero pill reads, so there is exactly one place to switch when the answer
 * changes — and no way to leave a stale "open to work" note behind.
 */
function Services() {
  return (
    <section className="services section" id="services" aria-labelledby="servicesHeading">
      <div className="container">
        <Reveal className="sectionHead" data-align="center">
          <p className="eyebrow">What I build</p>
          <h2 className="sectionTitle" id="servicesHeading">
            How I can <em>help you</em>
          </h2>
          <p className="sectionLede">
            Four kinds of work I take on, written as what you actually receive. Timelines
            are honest ranges for scoped work &mdash; not quotes.
          </p>
        </Reveal>

        <ul className="serviceGrid">
          {services.map((service, index) => (
            <Reveal
              as="li"
              key={service.id}
              className="serviceCard"
              delay={Math.min(index * 90, 270)}
            >
              <div className="serviceTop">
                <span className="serviceIcon" aria-hidden="true">
                  <Icon name={service.icon} size={20} />
                </span>
                <span className="pill" data-tone="mono">
                  {service.timeline}
                </span>
              </div>

              <h3 className="serviceTitle">{service.title}</h3>
              <p className="serviceSummary">{service.summary}</p>

              {/*
                A real list, not paragraphs with bullet characters: a screen reader
                announces "list, four items" and lets its user skip the lot, which
                is exactly the affordance someone comparing four cards wants.
              */}
              <ul className="serviceDeliverables">
                {service.deliverables.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={15} className="serviceCheck" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <ul
                className="serviceStack"
                aria-label={`${service.title}: typical stack`}
              >
                {service.stack.map((id) => (
                  <li key={id}>
                    <TechIcon id={id} size={18} />
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>

        {/* ── Process ───────────────────────────────────────────────────────── */}

        <Reveal className="processHead" delay={120}>
          <h3 className="processTitle" id="processHeading">
            How the work runs
          </h3>
          <p className="processLede">
            The same four steps every time, because the risk someone is really pricing
            is not the code &mdash; it is whether the project gets finished.
          </p>
        </Reveal>

        {/* An ordered list because the order is the content: scope precedes schema
            precedes build precedes handover, and shuffling them is the failure mode
            this list exists to rule out. */}
        <ol className="processList" aria-labelledby="processHeading">
          {processSteps.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              className="processStep"
              delay={Math.min(index * 80, 240)}
            >
              {/* The visible numeral is decorative — the <ol> already conveys
                  position, and announcing "01" before "one, Scope" is noise. */}
              <span className="processIndex" aria-hidden="true">
                0{index + 1}
              </span>
              <h4 className="processStepTitle">{step.title}</h4>
              <p className="processStepDetail">{step.detail}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="servicesCta" delay={160}>
          <p className="servicesCtaCopy">
            {site.availableForWork
              ? `Currently ${site.availabilityLabel.toLowerCase()}. If any of the above is close to what you need, the fastest start is a short message about the problem.`
              : 'Not taking on new work right now, but the door is open for a conversation about later.'}
          </p>
          <a href="#contact" className="btn" data-variant="primary">
            Start a conversation
            <Icon name="arrowRight" size={18} className="btnIcon" data-nudge="right" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export default Services
