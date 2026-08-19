import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react'

type RevealProps = {
  children: ReactNode
  /** Element to render. Keeps the markup semantic — reveal is presentation only. */
  as?: ElementType
  className?: string
  /** Stagger in ms, applied via a CSS custom property rather than a timer. */
  delay?: number
  /** Fraction of the element that must be visible before it reveals. */
  threshold?: number
  /**
   * Anything else is forwarded to the rendered element — `data-*` hooks,
   * `aria-*`, `id`. Without this, wrapping an element in Reveal would silently
   * drop attributes it previously carried.
   */
  [key: `data-${string}`]: unknown
}

/**
 * Reveals a single element as it scrolls into view.
 *
 * Two deliberate differences from a naive implementation:
 *
 * 1. It reveals *elements*, not whole sections. Wrapping an entire 120vh section
 *    in one opacity+blur transition means a single enormous composite layer and
 *    an all-or-nothing fade; per-element reveals stagger naturally and stay cheap.
 * 2. The stagger is a CSS `transition-delay`, not a `setTimeout`. A timer that
 *    fires after unmount touches a detached node, and a slow delay leaves the
 *    element invisible while it is already on screen.
 *
 * If `IntersectionObserver` is missing the element is shown immediately —
 * degrading to "visible" is always preferable to degrading to "blank".
 */
function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  threshold = 0.15,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)

  // Whether IntersectionObserver exists is a fixed property of the environment,
  // so it is resolved in the initializer. Starting at `true` when the API is
  // missing means the content is visible on first paint — degrading to "shown"
  // is always better than degrading to "blank".
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          setVisible(true)
          // One-shot: content should not fade back out when scrolled past.
          observer.disconnect()
        }
      },
      // The negative bottom margin means an element only counts as "in view"
      // once it is properly on screen, not while clipped at the very edge.
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])

  // CSSProperties has no index signature for custom properties, so the cast is
  // the standard escape hatch — narrower than widening `style` to `any`.
  const style = delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`.trim()}
      data-visible={visible || undefined}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Reveal
