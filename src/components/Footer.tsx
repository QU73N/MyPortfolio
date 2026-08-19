import { navItems, site, socials } from '../config/site'
import Icon from './Icon'
import '../style/Footer.css'

/**
 * Evaluated once at module load. The year is a static fact for the lifetime of
 * a page view, so there is no reason to recompute it on every render.
 */
const year = new Date().getFullYear()

function Footer() {
  return (
    <footer className="footer">
      <div className="footerInner container">
        <div className="footerBrand">
          <a href="#home" className="brand">
            <span className="brandMark" aria-hidden="true">
              {site.shortName.charAt(0)}
            </span>
            <span className="brandText">
              {site.shortName}
              <span aria-hidden="true">.</span>
            </span>
          </a>
          <p className="footerTagline">{site.role} &middot; {site.location}</p>
        </div>

        <nav className="footerNav" aria-label="Footer">
          <ul>
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="footerSocials">
          {socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                aria-label={social.label}
                {...(social.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                <Icon name={social.icon} size={18} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="footerBase container">
        <p>
          &copy; {year} {site.name}. Built with React, TypeScript &amp; Vite.
        </p>
        <a href="#home" className="footerTop">
          Back to top
          <Icon name="arrowRight" size={15} className="footerTopIcon" />
        </a>
      </div>
    </footer>
  )
}

export default Footer
