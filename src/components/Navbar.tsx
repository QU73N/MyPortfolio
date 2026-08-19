import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { navItems, site } from '../config/site'
import { useScrollState } from '../hooks/useScrollState'
import { useTheme } from '../hooks/useTheme'
import Icon from './Icon'
import '../style/Navbar.css'

/** Section ids the scroll-spy watches, in document order. */
const spyIds = ['home', ...navItems.map((item) => item.id)] as const

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const { scrolled, progress, activeId } = useScrollState(spyIds)

  const menuId = useId()
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const sheetRef = useRef<HTMLDivElement | null>(null)

  const close = useCallback(() => setMenuOpen(false), [])

  // Lock the page behind the sheet. Using a data attribute rather than an inline
  // style means the rule lives in CSS and cannot be clobbered by another writer.
  useEffect(() => {
    if (!menuOpen) return
    document.body.dataset.scrollLocked = 'true'
    return () => {
      delete document.body.dataset.scrollLocked
    }
  }, [menuOpen])

  // Escape to dismiss, and move focus into the sheet so a keyboard user is not
  // left tabbing through the page hidden behind it.
  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        triggerRef.current?.focus()
      }
    }

    sheetRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, close])

  // Rotating the phone to landscape can cross into the desktop layout, which
  // hides the trigger — leaving an open sheet with no way to close it.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 860px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) close()
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [close])

  return (
    <header className="navShell" data-scrolled={scrolled || undefined}>
      <nav className="nav container" aria-label="Primary">
        <a href="#home" className="brand" onClick={close}>
          <span className="brandMark" aria-hidden="true">
            {site.shortName.charAt(0)}
          </span>
          <span className="brandText">
            {site.shortName}
            <span aria-hidden="true">.</span>
          </span>
          <span className="srOnly">— back to top</span>
        </a>

        <ul className="navLinks">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="navLink"
                data-active={activeId === item.id || undefined}
                aria-current={activeId === item.id ? 'true' : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="navActions">
          <button
            type="button"
            className="iconButton"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'light'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>

          <a href="#contact" className="btn navCta" data-variant="primary" data-size="sm">
            Get in touch
          </a>

          <button
            ref={triggerRef}
            type="button"
            className="iconButton navToggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls={menuId}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {/* Reading progress. `aria-hidden` because it is a duplicate of the
          scrollbar the browser already exposes. */}
      <div className="navProgress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div
        id={menuId}
        ref={sheetRef}
        className="navSheet"
        data-open={menuOpen || undefined}
        // Hidden from assistive tech and taken out of the tab order while closed,
        // so nothing behind the toggle is reachable by keyboard.
        inert={!menuOpen || undefined}
      >
        <ul className="navSheetLinks">
          {navItems.map((item, index) => (
            <li key={item.id} style={{ '--i': index } as CSSProperties}>
              <a
                href={`#${item.id}`}
                onClick={close}
                data-active={activeId === item.id || undefined}
              >
                <span className="navSheetIndex" aria-hidden="true">
                  0{index + 1}
                </span>
                {item.label}
                <Icon name="arrowRight" size={18} />
              </a>
            </li>
          ))}
        </ul>

        <a
          href={`mailto:${site.email}`}
          className="btn"
          data-variant="secondary"
          data-full="true"
          onClick={close}
        >
          <Icon name="mail" size={18} />
          {site.email}
        </a>
      </div>

      {/* Click-off dismissal. A plain div with a click handler would be an
          a11y trap; Escape and the labelled toggle are the real controls, so
          this is purely a pointer convenience and stays aria-hidden. */}
      <div
        className="navScrim"
        data-open={menuOpen || undefined}
        onClick={close}
        aria-hidden="true"
      />
    </header>
  )
}

export default Navbar
