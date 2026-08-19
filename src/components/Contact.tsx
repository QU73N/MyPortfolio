import { useCallback, useEffect, useRef, useState } from 'react'
import { site, socials } from '../config/site'
import ContactForm from './ContactForm'
import Icon from './Icon'
import Reveal from './Reveal'
import '../style/Contact.css'

const COPIED_RESET_MS = 2000

function Contact() {
  const [copied, setCopied] = useState(false)
  const resetRef = useRef(0)

  // The reset timer must not fire into an unmounted tree.
  useEffect(() => () => window.clearTimeout(resetRef.current), [])

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.clearTimeout(resetRef.current)
      resetRef.current = window.setTimeout(() => setCopied(false), COPIED_RESET_MS)
    } catch {
      // Clipboard access is denied outside a secure context and in some
      // in-app browsers. The mailto link next to this button is the fallback,
      // so failing quietly is correct — there is nothing for the user to fix.
    }
  }, [])

  return (
    <section className="contact section" id="contact" aria-labelledby="contactHeading">
      <div className="container">
        <Reveal className="contactPanel">
          <div className="contactGlow" aria-hidden="true" />

          <div className="contactHead">
            <p className="eyebrow">Contact</p>
            <h2 className="sectionTitle" id="contactHeading">
              Let&rsquo;s build <em>something</em>.
            </h2>
            <p className="sectionLede">
              Open to internships, freelance work, and collaboration. Send a note and
              I&rsquo;ll reply within a day &mdash; usually much sooner.
            </p>
          </div>

          <ContactForm />

          {/*
            The form is the primary path now. This row stays as the fallback for
            anyone who would rather use their own client, and it is what the form's
            error branch points at — so it must not be moved below the fold.
          */}
          <p className="contactOr">
            <span>or email me directly</span>
          </p>

          <div className="contactEmail">
            <a
              href={`mailto:${site.email}`}
              className="contactEmailLink"
              aria-label={`Email ${site.name} at ${site.email}`}
            >
              <Icon name="mail" size={20} />
              <span className="contactEmailText">{site.email}</span>
            </a>

            <button
              type="button"
              className="contactCopy"
              onClick={copyEmail}
              /* The label carries the state so a screen reader hears the result;
                 the icon swap alone would be silent. */
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
            >
              <Icon name={copied ? 'check' : 'copy'} size={17} />
              <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Direct child of the centred flex column, so it inherits the panel's
              alignment and gap without any layout of its own. Rendered only when
              `resumeUrl` is set — see identity.ts. */}
          {site.resumeUrl && (
            <a
              href={site.resumeUrl}
              className="btn"
              data-variant="secondary"
              download
              aria-label={`Download ${site.name}'s resume as a PDF`}
            >
              <Icon name="download" size={18} className="btnIcon" data-nudge="down" />
              Download resume
            </a>
          )}

          <ul className="contactLinks">
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  className="contactLink"
                  {...(social.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  <span className="contactLinkIcon">
                    <Icon name={social.icon} size={19} />
                  </span>
                  <span className="contactLinkText">
                    <strong>{social.label}</strong>
                    <span>{social.handle}</span>
                  </span>
                  <Icon
                    name="arrowUpRight"
                    size={16}
                    className="btnIcon contactLinkArrow"
                    data-nudge="right"
                  />
                </a>
              </li>
            ))}
          </ul>

          <dl className="contactMeta">
            <div>
              <dt className="monoLabel">Based in</dt>
              <dd>{site.location}</dd>
            </div>
            <div>
              <dt className="monoLabel">Time zone</dt>
              <dd>{site.timeZoneLabel}</dd>
            </div>
            <div>
              <dt className="monoLabel">Status</dt>
              <dd className="contactStatus">
                <span className="contactStatusDot" aria-hidden="true" />
                {site.availableForWork ? 'Available for work' : 'Not currently available'}
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  )
}

export default Contact
