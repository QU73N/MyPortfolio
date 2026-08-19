import type { ReactNode, SVGProps } from 'react'

/**
 * Inline icon set.
 *
 * Icons are inlined rather than loaded as images so they inherit `currentColor`
 * and therefore track the theme for free — a black GitHub PNG is invisible on a
 * dark background, which is exactly the bug this avoids.
 *
 * Every icon is decorative: `aria-hidden` is set here, and the *label* belongs
 * on the interactive parent (`aria-label` on the link or button). That keeps
 * screen readers from announcing "graphic" alongside a perfectly good name.
 */

export type IconName =
  | 'arrowRight'
  | 'arrowUpRight'
  | 'check'
  | 'chevronDown'
  | 'copy'
  | 'download'
  | 'external'
  | 'gauge'
  | 'github'
  | 'grid'
  | 'layers'
  | 'linkedin'
  | 'mail'
  | 'mapPin'
  | 'menu'
  | 'moon'
  | 'plug'
  | 'sun'
  | 'x'

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName
  /** Rendered size in px for both width and height. */
  size?: number
}

const paths: Record<IconName, ReactNode> = {
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  check: <path d="m4 12.5 5 5L20 6.5" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </>
  ),
  download: <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14" />,
  external: (
    <>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14 21 3" />
    </>
  ),
  /* Speedometer: a half-circle dial with a needle. Reads as "measured", which is
     the point of the service it labels — the work starts from numbers. */
  gauge: (
    <>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path d="M12 17l3.9-6.4" />
      <circle cx="12" cy="17" r="1.5" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 1.5A10.5 10.5 0 0 0 1.5 12c0 4.64 3.01 8.57 7.18 9.96.53.1.72-.23.72-.5v-1.96c-2.92.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.05.08 1.6 1.08 1.6 1.08.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.34.1-2.78 0 0 .88-.28 2.89 1.08a10 10 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.57 1.44.21 2.51.11 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.32.72.96.72 1.94v2.87c0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z"
    />
  ),
  /* Four panes — a dashboard, drawn as the thing itself rather than as a metaphor. */
  grid: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.8" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" />
    </>
  ),
  /* Stacked planes: data, API, interface. The three tiers of the full-stack service. */
  layers: (
    <>
      <path d="M12 2.8 2.8 7.4l9.2 4.6 9.2-4.6L12 2.8Z" />
      <path d="m2.8 12.4 9.2 4.6 9.2-4.6" />
      <path d="m2.8 16.6 9.2 4.6 9.2-4.6" />
    </>
  ),
  linkedin: (
    <>
      <path d="M4.5 9.5v10M4.5 4.6v.1" />
      <path d="M10 19.5v-10M10 13.2c0-2 1.4-3.7 3.4-3.7s3.6 1.5 3.6 4v6" />
    </>
  ),
  mail: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3 7 8.15 5.6a1.5 1.5 0 0 0 1.7 0L21 7" />
    </>
  ),
  mapPin: (
    <>
      <path d="M20 10.5c0 5.5-8 11-8 11s-8-5.5-8-11a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10.5" r="2.75" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  moon: <path d="M20.5 14.8A8.8 8.8 0 0 1 9.2 3.5a8.8 8.8 0 1 0 11.3 11.3Z" />,
  /* A plug with its two pins — "connects to the backend you already have". */
  plug: (
    <>
      <path d="M9 2.5v4.5M15 2.5v4.5" />
      <path d="M6 7h12v3.2a6 6 0 0 1-12 0V7Z" />
      <path d="M12 16.2v5.3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </>
  ),
  x: <path d="m6 6 12 12M18 6 6 18" />,
}

function Icon({ name, size = 20, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}

export default Icon
