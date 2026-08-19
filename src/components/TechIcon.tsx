import type { ReactNode } from 'react'
import { marks, type TechId } from '../data/techMarks'

type TechIconProps = {
  id: TechId
  size?: number
}

/**
 * Renders the tile as well as the mark.
 *
 * The brand colour is set on the tile rather than on the artwork so that the tile
 * — and anything styling it, such as the card's hover tint — can reach the colour
 * through `currentColor`. Set on the inner `<svg>` it would be invisible to the
 * parent, and every hover state would need its own hardcoded value.
 *
 * The artwork itself lives in `data/techMarks` — see the note there on why the
 * table is not in this file.
 */
function TechIcon({ id, size = 26 }: TechIconProps) {
  const mark = marks[id]
  const mono =
    typeof mark.art === 'object' && mark.art !== null && 'mono' in mark.art
      ? (mark.art as { mono: string }).mono
      : null

  return (
    <span className="techTile" style={{ color: mark.color }}>
      {mono ? (
        <span className="techMono" aria-hidden="true">
          {mono}
        </span>
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          {mark.art as ReactNode}
        </svg>
      )}
    </span>
  )
}

export default TechIcon
