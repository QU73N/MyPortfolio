import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'ace-theme'

/**
 * Reads the theme that the inline bootstrap script in `index.html` already
 * committed to `<html data-theme>`.
 *
 * Reading the DOM rather than recomputing from storage keeps React and the
 * pre-paint script in agreement — otherwise the first render can disagree with
 * what the user is already looking at and cause a visible flip.
 */
function readAppliedTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

/**
 * Reads the persisted choice, if any.
 *
 * `localStorage` throws — not just returns null — in some private-browsing modes,
 * so every access is guarded. `null` means "no explicit choice yet", which is
 * what lets the OS preference keep winning.
 */
function readStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readAppliedTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    // Keeps the mobile browser chrome in step with the page.
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'light' ? '#fbfbfd' : '#0b0b0f'

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Private browsing or a full quota: the theme still applies for this
      // session, it just will not be remembered. Not worth surfacing.
    }
  }, [theme])

  // Follow the OS while the visitor has not made an explicit choice.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)')

    const onChange = (event: MediaQueryListEvent) => {
      // An explicit choice always wins over the OS.
      if (readStoredTheme()) return
      setTheme(event.matches ? 'light' : 'dark')
    }

    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggle }
}
