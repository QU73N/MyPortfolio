import { useEffect, useState } from 'react'

/**
 * Tracks the `prefers-reduced-motion` media query reactively.
 *
 * CSS already neutralises decorative transitions globally (see `base.css`), but
 * some effects are only expressible in JS — a typewriter that retypes forever,
 * or a carousel that advances on a timer. Those need to opt out at the source,
 * not just have their transition duration zeroed.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)

    // No initial read here: the lazy initializer above already captured the
    // current value, and re-setting it in the effect body would only trigger a
    // second render for state that has not changed.
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}
