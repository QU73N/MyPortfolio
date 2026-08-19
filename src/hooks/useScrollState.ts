import { useEffect, useState } from 'react'

type ScrollState = {
  /** True once the page has moved far enough to warrant a solid nav background. */
  scrolled: boolean
  /** 0–1 reading progress, drives the nav's progress rail. */
  progress: number
  /** Id of the section currently under the nav line, for the nav's active marker. */
  activeId: string
}

const SCROLLED_AT = 12

/**
 * One rAF-throttled scroll listener serving the whole navbar.
 *
 * Deliberately a single hook rather than three: `scrolled`, `progress`, and
 * scroll-spy all derive from the same scroll position, and three separate
 * listeners would do three times the layout reads for identical information.
 *
 * @param sectionIds Section ids in document order. The last one whose top has
 *   passed the nav line wins, which behaves correctly for sections both taller
 *   and shorter than the viewport (an IntersectionObserver threshold does not).
 */
export function useScrollState(sectionIds: readonly string[]): ScrollState {
  const [state, setState] = useState<ScrollState>({
    scrolled: false,
    progress: 0,
    activeId: sectionIds[0] ?? '',
  })

  useEffect(() => {
    let frame = 0

    const measure = () => {
      frame = 0

      const scrollY = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0

      // The line at which a section is considered "current": just under the nav,
      // nudged down a little so a heading feels active as it settles into view.
      const navHeight =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-h'),
        ) * 16 || 68
      const line = navHeight + window.innerHeight * 0.22

      let activeId = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= line) activeId = id
      }

      // Bottom of the page: always highlight the final section, even if it is
      // too short to ever cross the line on a tall viewport.
      if (docHeight > 0 && scrollY >= docHeight - 2) {
        activeId = sectionIds.at(-1) ?? activeId
      }

      setState((prev) => {
        const next: ScrollState = {
          scrolled: scrollY > SCROLLED_AT,
          progress,
          activeId,
        }
        // Bail out when nothing meaningful changed — avoids a re-render per frame.
        if (
          prev.scrolled === next.scrolled &&
          prev.activeId === next.activeId &&
          Math.abs(prev.progress - next.progress) < 0.004
        ) {
          return prev
        }
        return next
      })
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [sectionIds])

  return state
}
