import { useEffect, useState } from 'react'
import aceAvif from '../assets/ace.avif'
import aceWebp from '../assets/ace.webp'
import aceJpg from '../assets/ace.jpg'
import { heroStats, roles, site, socials } from '../config/site'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import Icon from './Icon'
import Picture, { type ImageSource } from './Picture'
import '../style/Hero.css'

const TYPE_MS = 65
const DELETE_MS = 32
const HOLD_MS = 1800
const SWITCH_MS = 420

/**
 * The one image on the page worth optimising hard: it is the LCP element on
 * every first visit. 832x844 is 2x its largest rendered box (26rem), and the
 * AVIF is 18 KB against the 94 KB master.
 */
const portrait: ImageSource = {
  avif: aceAvif,
  webp: aceWebp,
  src: aceJpg,
  width: 832,
  height: 844,
}

function Hero() {
  const reducedMotion = usePrefersReducedMotion()

  const [roleIndex, setRoleIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    // An endlessly retyping headline is exactly the kind of motion this query
    // exists to suppress, so bail out entirely and render the primary role.
    if (reducedMotion) return

    // `roles` is a non-empty const tuple, so index 0 is always present — the
    // fallback exists to satisfy noUncheckedIndexedAccess on the dynamic index.
    const current = roles[roleIndex] ?? roles[0]

    if (!deleting && typed === current) {
      const hold = window.setTimeout(() => setDeleting(true), HOLD_MS)
      return () => window.clearTimeout(hold)
    }

    if (deleting && typed === '') {
      const next = window.setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % roles.length)
        setDeleting(false)
      }, SWITCH_MS)
      return () => window.clearTimeout(next)
    }

    const tick = window.setTimeout(
      () => {
        setTyped((prev) =>
          deleting ? current.slice(0, prev.length - 1) : current.slice(0, prev.length + 1),
        )
      },
      deleting ? DELETE_MS : TYPE_MS,
    )

    return () => window.clearTimeout(tick)
  }, [typed, deleting, roleIndex, reducedMotion])

  const roleText = reducedMotion ? roles[0] : typed

  return (
    <section className="hero section" id="home" aria-labelledby="heroHeading">
      <div className="heroInner container">
        <div className="heroCopy">
          {site.availableForWork && (
            <p className="heroStatus">
              <span className="heroStatusDot" aria-hidden="true" />
              {site.availabilityLabel}
            </p>
          )}

          <h1 className="heroHeading" id="heroHeading">
            Hi, I&rsquo;m {site.shortName}
            <span className="heroDot" aria-hidden="true">
              .
            </span>
          </h1>

          {/*
            The visible role is animated character-by-character, which is noise to
            a screen reader. The full role is announced once from the visually
            hidden copy, and the animated node is hidden from the a11y tree.
          */}
          <p className="heroRole">
            <span className="srOnly">{site.role}</span>
            <span className="heroRoleText" aria-hidden="true">
              {roleText}
              {!reducedMotion && <span className="heroCaret" />}
            </span>
          </p>

          <p className="heroTagline">{site.tagline}</p>

          <div className="heroActions">
            <a href="#projects" className="btn" data-variant="primary">
              View projects
              <Icon name="arrowRight" size={18} className="btnIcon" data-nudge="right" />
            </a>
            {/* Rendered only when there is a file to point at, so this can never
                become a link to a missing PDF. See `resumeUrl` in identity.ts. */}
            {site.resumeUrl && (
              <a
                href={site.resumeUrl}
                className="btn"
                data-variant="secondary"
                download
                aria-label={`Download ${site.name}'s résumé as a PDF`}
              >
                <Icon name="download" size={18} className="btnIcon" data-nudge="down" />
                Résumé
              </a>
            )}
            <a href="#contact" className="btn" data-variant="secondary">
              Get in touch
            </a>
          </div>

          <ul className="heroSocials">
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  className="heroSocialLink"
                  aria-label={social.label}
                  {...(social.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  <Icon name={social.icon} size={18} />
                </a>
              </li>
            ))}
            <li className="heroLocation">
              <Icon name="mapPin" size={16} />
              {site.location}
            </li>
          </ul>
        </div>

        <div className="heroPortrait">
          <div className="heroPortraitGlow" aria-hidden="true" />
          <div className="heroPortraitFrame">
            <Picture
              source={portrait}
              alt={`${site.name}, ${site.role}`}
              className="heroImage"
              /* Above the fold: load eagerly and hint the highest fetch priority
                 so it does not lose the race to the font files. The build also
                 emits a matching <link rel="preload"> — see vite.config.ts —
                 because an image imported by a component is invisible to the
                 browser's preload scanner until the JS has parsed and rendered. */
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <p className="heroBadge" aria-hidden="true">
            <span className="monoLabel">Based in</span>
            {/* From config, not a literal — this used to read "Manila · UTC+8"
                while the line above it said Valenzuela City. The time zone is
                already shown next to the live clock in the About section. */}
            <strong>{site.locationShort}</strong>
          </p>
        </div>
      </div>

      <dl className="heroStats container">
        {heroStats.map((stat) => (
          <div className="heroStat" key={stat.label}>
            <dt className="heroStatLabel">{stat.label}</dt>
            <dd className="heroStatValue">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default Hero
