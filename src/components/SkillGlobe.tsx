import { useEffect, useRef } from 'react'
import { skills, type SkillCategory } from '../data/skills'
import { techColor } from '../data/techMarks'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import '../style/SkillGlobe.css'

/**
 * A rotating sphere of technology names, drawn with Canvas 2D and about a page of
 * trigonometry. No Three.js, no react-three-fiber, no WebGL.
 *
 * That is a deliberate trade, not a limitation. Three.js plus its React bindings
 * is ~150 KB gzipped — several times this entire bundle — and the only thing it
 * would buy here is a lit, textured sphere nobody asked for. Seventeen labels on
 * a perspective-projected sphere needs one `requestAnimationFrame` loop, one sort,
 * and seventeen `fillText` calls. The site's claim that its only runtime
 * dependencies are `react` and `react-dom` survives intact.
 *
 * ── The look it is going for ────────────────────────────────────────────────
 * A drafted instrument, not a hero graphic. Four layers, back to front:
 *
 *   1. A still aperture ring with a 48-step tick dial, in screen space, never
 *      rotated — the one element that holds position while the rest turns.
 *   2. A graticule of five latitude rings and six meridians, alpha running with
 *      the cube of depth so the near face is a crisp grid and the far face is
 *      almost nothing.
 *   3. A hairline mesh between technologies that sit within 60° of each other,
 *      which is what makes seventeen dots read as one connected stack.
 *   4. The dots themselves in their own brand colours, and names set at one fixed
 *      monospace size on short leader lines beside them.
 *
 * Two earlier versions missed in opposite directions, and the notes on both are
 * kept because the failure modes are not obvious. Three tilted rings with
 * depth-scaled bold labels and a blurred purple radial gradient behind them is the
 * stock generated-globe look. Overcorrecting to two great circles and no glow was
 * worse in a different way: it read as a circle with a stray arc in it, and there
 * was nothing for the point cloud to sit on. What actually separates a drafted
 * globe from a wireframe basket is the steepness of the depth falloff, not the
 * number of lines.
 *
 * The accent colour appears in exactly one place — four 5px cardinal ticks. The
 * brand colours belong to the technologies.
 *
 * ── Accessibility contract ─────────────────────────────────────────────────
 * This component is **decorative and nothing else**. The canvas is `aria-hidden`
 * and not focusable, and every skill it draws is also present in the real `<dl>`
 * index that `Skills` renders beneath it. Nothing here is the only route to a
 * piece of information, so a screen reader, a text browser, or a failed paint all
 * still leave a complete, scannable skill list on the page.
 *
 * The overlap test in the label pass makes that guarantee load-bearing rather than
 * merely nice: on a small canvas the sphere legitimately prints only a handful of
 * the seventeen names, and the index is what makes that an aesthetic decision
 * instead of lost content.
 *
 * Under `prefers-reduced-motion` no animation frame is ever scheduled: the sphere
 * is drawn once, at a fixed flattering angle, and redrawn only when the active
 * filter, the theme, or the canvas size changes. It is a still image, not a
 * paused animation.
 */

/** Radians between successive Fibonacci-lattice points: π × (3 − √5). */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** Idle yaw, radians per second. Slow enough to read a label as it passes. */
const AUTO_SPIN = 0.16

/** Camera distance in sphere radii. Sets how strong the perspective reads. */
const CAMERA_DISTANCE = 3.2

/**
 * Largest projected radius, in units of the sphere radius.
 *
 * Perspective pushes near-side points outward, so the silhouette of the projected
 * point cloud is slightly wider than the sphere itself. Maximising
 * `cos θ · CAMERA_DISTANCE / (CAMERA_DISTANCE − sin θ)` over θ gives ≈1.053 at
 * `CAMERA_DISTANCE = 3.2`. The layout reserves a little more than that so a
 * near-equator label can never be clipped by the canvas edge.
 */
const PROJECTION_OVERSHOOT = 1.06

/**
 * Inset in CSS px reserved for the label beside each node's dot.
 *
 * Labels sit to the *side* of their dot rather than under it, so this is mostly
 * buying horizontal room. It cannot buy enough — a label on a dot at the far
 * right of the front hemisphere would still overrun the canvas — which is why the
 * draw code flips a label to the dot's left when the right side is out of space.
 */
const LABEL_INSET = 40

/** Pointer must land within this many CSS px of a dot to highlight it. */
const HIT_RADIUS = 22

/**
 * Labels are drawn at one fixed size rather than scaled by depth.
 *
 * Depth is already carried by the dot's radius, the leader line, and the text's
 * alpha. Scaling the type as well made the sphere read as a generic tag cloud —
 * seventeen names at seventeen sizes — where a single typeset size reads as an
 * annotated diagram, which is what this is.
 */
const LABEL_FONT_SIZE = 10.5

/** Vertical box a label occupies, for the overlap test. */
const LABEL_LINE_HEIGHT = 12

/** Length of the hairline leader from the dot to its label. */
const LEADER_LENGTH = 7

/** Gap between the end of the leader and the first glyph. */
const LABEL_GAP = 4

/** Drag spin decay time constant, in seconds. Framerate-independent. */
const DRAG_DECAY_TAU = 0.34

/** Seconds for a node to cross-fade when the active filter changes. */
const FILTER_FADE_TAU = 0.16

/** Pitch is clamped so the sphere never tips far enough to read as a flat ring. */
const MAX_PITCH = 0.55

/** Fixed orientation for the reduced-motion still. Chosen to spread the labels. */
const STILL_YAW = 0.62
const STILL_PITCH = -0.2

/** A frame gap longer than this is a tab-return, not a slow frame — clamp it. */
const MAX_FRAME_SECONDS = 0.05

/** Below this depth a label is dropped entirely; see the note at its use site. */
const LABEL_DEPTH_CUTOFF = 0.36

/**
 * The graticule: latitude rings and meridians, as on a drafted globe.
 *
 * An earlier version drew two perpendicular great circles, on the theory that
 * fewer lines meant less of the stock "tech globe" look. It went too far — a thin
 * outline with a single arc across it does not read as a sphere at all, it reads
 * as a circle with a stray line in it, and the point cloud inside had nothing to
 * sit on.
 *
 * What separates a drafted graticule from the stock cage is not the number of
 * lines, it is the depth falloff. The generated look comes from a wireframe of
 * uniformly bright lines wrapping visibly around the back. Here the alpha runs
 * with the *cube* of depth, so the near face is a crisp grid and the far face is
 * almost nothing: you read a curved surface turning towards you rather than a
 * transparent basket.
 */
const GRATICULE_LATITUDES = [-0.8, -0.4, 0, 0.4, 0.8]
const GRATICULE_MERIDIANS = 6
const ARC_SEGMENTS = 48

/** Alpha envelope for the graticule, from the far face to the near face. */
const GRATICULE_ALPHA_MIN = 0.012
const GRATICULE_ALPHA_MAX = 0.15

/**
 * Number of alpha steps the graticule is quantised into.
 *
 * Every segment needs its own alpha, and `strokeStyle` can only hold one value
 * per `stroke()` — which naively means one `beginPath`/`stroke` pair per segment,
 * or around 530 of them per frame once there are five rings and six meridians.
 * Bucketing the segments into a handful of `Path2D` objects by depth and stroking
 * each once brings that back to seven calls a frame. Seven steps is past the point
 * where the banding is visible at these alphas.
 */
const DEPTH_BUCKETS = 7

/**
 * Cosine of the widest angular gap that still counts as "neighbouring".
 *
 * The mesh drawn from these pairs is the one piece of structure here that carries
 * meaning rather than just volume: it makes seventeen scattered dots read as one
 * connected system instead of confetti. 0.5 is 60°, which on a seventeen-point
 * Fibonacci lattice (nearest-neighbour spacing ≈ 49°) gives each technology four
 * or five links — enough to read as a lattice, sparse enough to see through.
 */
const MESH_MAX_DOT = 0.5

/**
 * Subdivisions per mesh edge.
 *
 * The edges have to be great-circle arcs, not chords. A chord between two points
 * 60° apart on a radius-r sphere bows away from the surface by r(1 − cos 30°) ≈
 * 0.13r — around 27px on a 200px sphere — so it visibly cuts through the globe and
 * reads as a mistake rather than as a link along the surface. Six segments of
 * spherical interpolation keeps the error under a pixel.
 */
const MESH_SEGMENTS = 6

/** The fine tick dial around the aperture. `TICKS_MINOR` must be a multiple of 4. */
const TICKS_MINOR = 48
const TICK_LENGTH = 5
const TICK_LENGTH_MINOR = 2.5

/**
 * Flat tint filling the sphere's silhouette, so the wireframe reads as a body.
 *
 * A flat 2% fill, deliberately not a radial gradient: a gradient here is a glow,
 * and a soft bloom behind a wireframe globe is the exact thing this design is
 * trying not to look like. This just stops the graticule from floating.
 */
const BODY_TINT = 0.022

/**
 * The fixed silhouette ring, in units of the sphere radius.
 *
 * Drawn once per frame in screen space and *not* rotated, so the spinning point
 * cloud reads as sitting inside a still aperture. It is the one element that
 * holds position, which is what stops the whole composition from drifting.
 */
const APERTURE_SCALE = 1.055

type Node = {
  name: string
  category: SkillCategory
  /** Brand colour pre-split into `'r, g, b'`, ready to interpolate into `rgb()`. */
  channels: string
  /** Position on the unit sphere. */
  x: number
  y: number
  z: number
  /**
   * Animated 0…1 "matches the active filter" weight. Eased per frame rather than
   * snapped, so changing filter reads as the sphere dimming rather than flickering.
   */
  lit: number
}

/**
 * `'#61DAFB'` → `'97, 218, 251'`.
 *
 * Done once at module scope rather than inside the render loop: canvas has no
 * equivalent of `color-mix()`, so every alpha variant has to be built as a string,
 * and re-parsing seventeen hex triplets sixty times a second to produce constants
 * is pure waste.
 */
function hexToChannels(hex: string): string {
  const value = parseInt(hex.slice(1), 16)
  return `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`
}

/**
 * Distributes n points near-evenly over a unit sphere (Fibonacci lattice).
 *
 * Evenness matters more here than it might seem: naive uniform-random spherical
 * coordinates cluster hard at the poles, which with only seventeen points shows
 * up as two knots of overlapping text and a bare equator.
 */
function buildNodes(): Node[] {
  const count = skills.length

  return skills.map((skill, index) => {
    // Offsetting by a half step keeps both poles clear of a label.
    const y = 1 - ((index + 0.5) / count) * 2
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = index * GOLDEN_ANGLE

    return {
      name: skill.name,
      category: skill.category,
      channels: hexToChannels(techColor(skill.id)),
      x: Math.cos(theta) * ringRadius,
      y,
      z: Math.sin(theta) * ringRadius,
      lit: 1,
    }
  })
}

/**
 * Index pairs for every two technologies close enough together on the sphere to be
 * drawn as linked, with the interpolation constants each edge needs.
 *
 * Computed once, at module scope, from the lattice positions — which never change,
 * because the lattice is a pure function of `skills.length`. Seventeen nodes is 136
 * candidate pairs; doing that comparison per frame would be 8,160 dot products a
 * second to arrive at the same answer every time.
 *
 * `omega` and `sinOmega` are the great-circle interpolation terms, cached here for
 * the same reason: two `Math.acos` calls per edge per frame buys nothing when the
 * angle between two fixed points is itself fixed.
 */
function buildEdges(nodes: readonly Node[]) {
  const edges: { a: number; b: number; omega: number; sinOmega: number }[] = []

  for (let i = 0; i < nodes.length; i += 1) {
    const first = nodes[i]
    if (!first) continue

    for (let j = i + 1; j < nodes.length; j += 1) {
      const second = nodes[j]
      if (!second) continue

      // Both are unit vectors, so the dot product *is* the cosine of the angle
      // between them — no normalisation needed.
      const cosine = first.x * second.x + first.y * second.y + first.z * second.z
      if (cosine < MESH_MAX_DOT) continue

      // Clamped before acos: floating-point error on a dot product of unit vectors
      // can land a hair outside [-1, 1], and acos returns NaN there, which would
      // silently drop the edge.
      const omega = Math.acos(Math.max(-1, Math.min(1, cosine)))
      edges.push({ a: i, b: j, omega, sinOmega: Math.sin(omega) })
    }
  }

  return edges
}

/** Reads a `--*-rgb` token as an `r, g, b` string usable inside `rgb()`. */
function readChannels(styles: CSSStyleDeclaration, token: string, fallback: string) {
  const raw = styles.getPropertyValue(token).trim()
  return raw ? raw.replace(/\s+/g, ', ') : fallback
}

/** Sphere radius in CSS px for a given canvas box, or 0 if there is no room. */
function sphereRadius(width: number, height: number) {
  const span = Math.min(width, height)
  // Proportional rather than a flat 40px: a phone-sized canvas cannot spare that
  // much margin, and giving it up there would shrink the sphere to a marble. The
  // labels degrade gracefully instead — the overlap test simply prints fewer names
  // when there is less room for them.
  const inset = Math.min(LABEL_INSET, span * 0.11)
  return Math.max(0, span / 2 / PROJECTION_OVERSHOOT - inset)
}

/**
 * Dot radius in CSS px. Depth drives it, so the near side reads nearer.
 *
 * The floor matters as much as the ceiling. At a 1.5px minimum the far-hemisphere
 * dots were single faint pixels that read as sensor noise rather than as the back
 * of a sphere — and since the graticule behind them is nearly transparent by
 * design, they are the only thing describing the far surface. 2px is the point
 * where a dot still reads as a dot.
 *
 * Kept out of the draw loop because the label pass needs the same number to know
 * where its leader line starts, and two copies of this expression drifting apart
 * would show up as a leader that either overlaps its dot or floats away from it.
 */
function dotRadiusFor(depth: number, hovered: boolean) {
  return (2 + 2.1 * depth) * (hovered ? 1.6 : 1)
}

type SkillGlobeProps = {
  /** Active category from the filter row, or `'all'`. Drives which nodes stay lit. */
  filter: SkillCategory | 'all'
}

function SkillGlobe({ filter }: SkillGlobeProps) {
  const reducedMotion = usePrefersReducedMotion()

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  /**
   * Everything the render loop mutates lives in one ref.
   *
   * None of it belongs in React state: it changes up to sixty times a second and
   * nothing in the tree renders differently as a result. Putting yaw in `useState`
   * would re-render this component — and re-run reconciliation — once per frame
   * to produce byte-identical markup.
   */
  const sceneRef = useRef({
    nodes: buildNodes(),
    yaw: STILL_YAW,
    pitch: STILL_PITCH,
    /** Yaw velocity contributed by a drag, in radians per second. */
    velocity: 0,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    /** Index of the node under the pointer, or -1. */
    hovered: -1,
    /** CSS pixel size of the canvas box, kept in step by the ResizeObserver. */
    width: 0,
    height: 0,
  })

  // The loop reads the filter through a ref so a filter change does not tear down
  // and re-create the animation frame — which would reset the drag velocity and
  // visibly stutter the spin every time someone clicks a chip.
  const filterRef = useRef(filter)

  /** Set only under reduced motion, where a change has to be painted by hand. */
  const repaintRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const ctx = canvas.getContext('2d')
    // A browser that hands back no 2D context still gets the full skills list
    // below; the sphere is the only thing lost, which is the correct casualty.
    if (!ctx) return

    const scene = sceneRef.current

    // Derived from the lattice, which is fixed for a given `skills.length`, so this
    // runs once per mount rather than once per frame. See `buildEdges`.
    const edges = buildEdges(scene.nodes)

    /* ── Theme ────────────────────────────────────────────────────────────────
     * Canvas cannot inherit a CSS custom property, and `ctx.font` does not resolve
     * `var()` — an unparseable font string is silently ignored and the label
     * renders in the 10px sans-serif default. So the tokens are resolved out of
     * the computed style and cached. Reading them inside the draw call would force
     * a style recalculation every frame.
     * ─────────────────────────────────────────────────────────────────────── */
    let textChannels = '232, 232, 237'
    let accentChannels = '192, 132, 252'
    let fontStack = 'ui-monospace, monospace'

    /**
     * Rendered width of every label, in CSS px, parallel to `scene.nodes`.
     *
     * `measureText` forces a text-shaping pass, and the overlap test below needs a
     * width for every candidate label on every frame. But the strings never change
     * and the size is now fixed, so the only thing that can invalidate a width is
     * the font itself — which means this is measured once per theme read rather
     * than seventeen times per frame.
     */
    let labelWidths: number[] = []

    const labelFont = () => `500 ${LABEL_FONT_SIZE}px ${fontStack}`

    const readTheme = () => {
      const styles = getComputedStyle(canvas)
      textChannels = readChannels(styles, '--text-rgb', textChannels)
      accentChannels = readChannels(styles, '--accent-rgb', accentChannels)
      // The mono token, not the inherited body font: these are technology names in
      // a technical drawing, and the tabular feel is the point. Read as a custom
      // property because `ctx.font` will not resolve `var()` — it fails silently
      // and drops to a 10px sans default.
      const mono = styles.getPropertyValue('--font-mono').trim()
      if (mono) fontStack = mono

      ctx.font = labelFont()
      labelWidths = scene.nodes.map((node) => ctx.measureText(node.name).width)
    }

    readTheme()

    /* ── Sizing ─────────────────────────────────────────────────────────────── */

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      // Capped at 2: beyond that the extra pixels are invisible and the fill cost
      // is real on exactly the low-powered phones that report a high ratio.
      const ratio = Math.min(window.devicePixelRatio || 1, 2)

      scene.width = rect.width
      scene.height = rect.height
      canvas.width = Math.round(rect.width * ratio)
      canvas.height = Math.round(rect.height * ratio)
      // One transform, set on resize rather than per frame, lets every draw call
      // below work in plain CSS pixels.
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    /* ── Draw ─────────────────────────────────────────────────────────────────
     * One frame: rotate every point, project it, sort back-to-front, paint.
     * ─────────────────────────────────────────────────────────────────────── */

    const draw = () => {
      const { width, height } = scene
      if (width === 0 || height === 0) return

      ctx.clearRect(0, 0, width, height)

      const centerX = width / 2
      const centerY = height / 2
      const radius = sphereRadius(width, height)
      if (radius === 0) return

      const cosYaw = Math.cos(scene.yaw)
      const sinYaw = Math.sin(scene.yaw)
      const cosPitch = Math.cos(scene.pitch)
      const sinPitch = Math.sin(scene.pitch)

      /** Yaw about Y, then pitch about X, then a perspective divide. */
      const project = (x: number, y: number, z: number) => {
        const rx = x * cosYaw - z * sinYaw
        const rz = x * sinYaw + z * cosYaw
        const ry = y * cosPitch - rz * sinPitch
        const rzz = y * sinPitch + rz * cosPitch

        const k = CAMERA_DISTANCE / (CAMERA_DISTANCE - rzz)

        return {
          sx: centerX + rx * radius * k,
          sy: centerY + ry * radius * k,
          /** 0 at the far pole, 1 at the near pole — the only depth cue needed. */
          depth: (rzz + 1) / 2,
        }
      }

      // One line width for the whole frame. Every stroke below is a hairline.
      ctx.lineWidth = 1

      /* ── Aperture ─────────────────────────────────────────────────────────────
       * A still ring at the sphere's silhouette plus four cardinal ticks, drawn in
       * screen space and never rotated. It gives the composition one element that
       * holds position while everything inside it turns, which is the difference
       * between a diagram and a screensaver.
       * ─────────────────────────────────────────────────────────────────────── */

      const aperture = radius * APERTURE_SCALE

      /* A flat tint inside the silhouette, so the graticule has a body to sit on
         rather than hanging in space. See BODY_TINT. */
      ctx.fillStyle = `rgb(${textChannels}, ${BODY_TINT})`
      ctx.beginPath()
      ctx.arc(centerX, centerY, aperture, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = `rgb(${textChannels}, 0.085)`
      ctx.beginPath()
      ctx.arc(centerX, centerY, aperture, 0, Math.PI * 2)
      ctx.stroke()

      /* The tick dial. Minor ticks every 7.5° batched into a single path — they all
         share one alpha, so there is no reason to pay for 44 separate strokes. */
      const minorTicks = new Path2D()
      for (let tick = 0; tick < TICKS_MINOR; tick += 1) {
        // Cardinals are drawn separately below, in accent, and longer.
        if (tick % (TICKS_MINOR / 4) === 0) continue
        const angle = (tick / TICKS_MINOR) * Math.PI * 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        minorTicks.moveTo(centerX + cos * (aperture + 3), centerY + sin * (aperture + 3))
        minorTicks.lineTo(
          centerX + cos * (aperture + 3 + TICK_LENGTH_MINOR),
          centerY + sin * (aperture + 3 + TICK_LENGTH_MINOR),
        )
      }
      ctx.strokeStyle = `rgb(${textChannels}, 0.1)`
      ctx.stroke(minorTicks)

      // The only accent-coloured marks on the canvas, and they are four 5px ticks.
      // That restraint is deliberate: the brand colours belong to the technologies.
      ctx.strokeStyle = `rgb(${accentChannels}, 0.4)`
      for (let quarter = 0; quarter < 4; quarter += 1) {
        const angle = (quarter / 4) * Math.PI * 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        ctx.beginPath()
        ctx.moveTo(centerX + cos * (aperture + 3), centerY + sin * (aperture + 3))
        ctx.lineTo(
          centerX + cos * (aperture + 3 + TICK_LENGTH),
          centerY + sin * (aperture + 3 + TICK_LENGTH),
        )
        ctx.stroke()
      }

      /* ── Graticule ────────────────────────────────────────────────────────────
       * Five latitude rings and six meridians, every segment bucketed by its own
       * depth so one `stroke()` per bucket paints the lot. See DEPTH_BUCKETS.
       * ─────────────────────────────────────────────────────────────────────── */

      const buckets: Path2D[] = []
      for (let i = 0; i < DEPTH_BUCKETS; i += 1) buckets.push(new Path2D())

      /** Adds a projected polyline to whichever depth buckets its segments fall in. */
      const addFaded = (points: { sx: number; sy: number; depth: number }[]) => {
        for (let i = 1; i < points.length; i += 1) {
          const from = points[i - 1]
          const to = points[i]
          if (!from || !to) continue

          const depth = (from.depth + to.depth) / 2
          const slot = Math.max(
            0,
            Math.min(DEPTH_BUCKETS - 1, Math.round(depth * (DEPTH_BUCKETS - 1))),
          )
          const path = buckets[slot]
          if (!path) continue

          path.moveTo(from.sx, from.sy)
          path.lineTo(to.sx, to.sy)
        }
      }

      // Latitude rings: at latitude φ the ring sits at height sin φ with radius cos φ.
      for (const latitude of GRATICULE_LATITUDES) {
        const ringY = Math.sin(latitude)
        const ringRadius = Math.cos(latitude)
        const points = []

        for (let step = 0; step <= ARC_SEGMENTS; step += 1) {
          const angle = (step / ARC_SEGMENTS) * Math.PI * 2
          points.push(
            project(Math.cos(angle) * ringRadius, ringY, Math.sin(angle) * ringRadius),
          )
        }

        addFaded(points)
      }

      // Meridians: full great circles through both poles. Only half a turn of
      // longitude is needed — each circle already covers the opposite side.
      for (let m = 0; m < GRATICULE_MERIDIANS; m += 1) {
        const longitude = (m / GRATICULE_MERIDIANS) * Math.PI
        const cosLon = Math.cos(longitude)
        const sinLon = Math.sin(longitude)
        const points = []

        for (let step = 0; step <= ARC_SEGMENTS; step += 1) {
          const angle = (step / ARC_SEGMENTS) * Math.PI * 2
          const sin = Math.sin(angle)
          points.push(project(sin * cosLon, Math.cos(angle), sin * sinLon))
        }

        addFaded(points)
      }

      for (let slot = 0; slot < DEPTH_BUCKETS; slot += 1) {
        const path = buckets[slot]
        if (!path) continue

        const depth = slot / (DEPTH_BUCKETS - 1)
        // Cubed, not linear. This is the whole difference between a drafted globe
        // and a wireframe basket: the far side has to almost disappear.
        const alpha =
          GRATICULE_ALPHA_MIN +
          (GRATICULE_ALPHA_MAX - GRATICULE_ALPHA_MIN) * depth * depth * depth
        ctx.strokeStyle = `rgb(${textChannels}, ${alpha.toFixed(4)})`
        ctx.stroke(path)
      }

      /* ── Mesh ─────────────────────────────────────────────────────────────────
       * Hairline great-circle arcs between neighbouring technologies. This is the
       * one mark on the canvas that says something rather than just describing the
       * sphere: it turns seventeen loose dots into a lattice.
       *
       * Neutral, and fainter than the graticule's near face on purpose — the brand
       * colours have to stay the brightest thing here, or the mesh becomes the
       * subject and the names become texture.
       * ─────────────────────────────────────────────────────────────────────── */

      const meshBuckets: Path2D[] = []
      for (let i = 0; i < DEPTH_BUCKETS; i += 1) meshBuckets.push(new Path2D())

      for (const edge of edges) {
        const from = scene.nodes[edge.a]
        const to = scene.nodes[edge.b]
        if (!from || !to) continue

        // The dimmer end gates the edge, so filtering to one category fades out
        // every link that leaves it and leaves the matching cluster wired up.
        const lit = Math.min(from.lit, to.lit)
        if (lit < 0.02) continue

        /* Spherical interpolation, so the link lies *on* the surface. See
           MESH_SEGMENTS for why a straight line is not close enough. */
        let previous: { sx: number; sy: number; depth: number } | null = null

        for (let step = 0; step <= MESH_SEGMENTS; step += 1) {
          const t = step / MESH_SEGMENTS
          const weightFrom = Math.sin((1 - t) * edge.omega) / edge.sinOmega
          const weightTo = Math.sin(t * edge.omega) / edge.sinOmega

          const point = project(
            from.x * weightFrom + to.x * weightTo,
            from.y * weightFrom + to.y * weightTo,
            from.z * weightFrom + to.z * weightTo,
          )

          if (previous) {
            const depth = (previous.depth + point.depth) / 2
            const slot = Math.max(
              0,
              Math.min(DEPTH_BUCKETS - 1, Math.round(depth * lit * (DEPTH_BUCKETS - 1))),
            )
            const path = meshBuckets[slot]
            if (path) {
              path.moveTo(previous.sx, previous.sy)
              path.lineTo(point.sx, point.sy)
            }
          }

          previous = point
        }
      }

      for (let slot = 0; slot < DEPTH_BUCKETS; slot += 1) {
        const path = meshBuckets[slot]
        if (!path) continue

        const depth = slot / (DEPTH_BUCKETS - 1)
        const alpha = 0.014 + 0.075 * depth * depth
        ctx.strokeStyle = `rgb(${textChannels}, ${alpha.toFixed(4)})`
        ctx.stroke(path)
      }

      /* ── Dots, far to near ──────────────────────────────────────────────────── */

      const projected = scene.nodes
        .map((node, index) => ({ node, index, ...project(node.x, node.y, node.z) }))
        .sort((a, b) => a.depth - b.depth)

      for (const { node, index, sx, sy, depth } of projected) {
        const hovered = scene.hovered === index

        // `lit` gates the whole node, so a filtered-out skill fades to a faint
        // ghost rather than vanishing — the sphere keeps its shape either way.
        const presence = 0.14 + 0.86 * node.lit
        const dotRadius = dotRadiusFor(depth, hovered)

        ctx.fillStyle = `rgb(${node.channels}, ${((0.3 + 0.7 * depth) * presence).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(sx, sy, dotRadius, 0, Math.PI * 2)
        ctx.fill()

        if (hovered) {
          // The node's own brand colour, not the site accent. A purple ring around
          // a yellow JavaScript dot was the single detail that made this read as
          // generated decoration rather than something drawn on purpose.
          ctx.strokeStyle = `rgb(${node.channels}, 0.55)`
          ctx.beginPath()
          ctx.arc(sx, sy, dotRadius + 4.5, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      /* ── Labels, near to far ──────────────────────────────────────────────────
       * Each name is annotated beside its dot on a short leader line, at one fixed
       * size, and a name that would print on top of an already-placed one is
       * dropped. Iterating front-to-back means the label that survives a collision
       * is always the one nearest the viewer, which is the one the eye is on.
       * ─────────────────────────────────────────────────────────────────────── */

      ctx.font = labelFont()
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      // Supported in current Chromium, Firefox, and Safari. Assigning it where it
      // is not lands on an ordinary JS property and is inert, so there is nothing
      // to feature-detect and nothing to fall back to.
      ctx.letterSpacing = '0.04em'

      /** Boxes already taken this frame. */
      const claimed: { x0: number; y0: number; x1: number; y1: number }[] = []

      for (let i = projected.length - 1; i >= 0; i -= 1) {
        const entry = projected[i]
        if (!entry) continue
        const { node, index, sx, sy, depth } = entry
        const hovered = scene.hovered === index

        // Far-side names are dropped rather than merely dimmed: seventeen
        // half-transparent labels stacked front and back is unreadable mush, and
        // the depth cue is stronger when the back of the sphere is only dots. A
        // filtered-out node loses its label for the same reason — its dot still
        // holds the sphere's shape, which is all it is being asked to do.
        if (!hovered && (depth < LABEL_DEPTH_CUTOFF || node.lit < 0.5)) continue

        const textWidth = labelWidths[index] ?? 0
        const dotRadius = dotRadiusFor(depth, hovered)
        const reach = dotRadius + 2 + LEADER_LENGTH + LABEL_GAP

        // Flip the annotation to the dot's left once the right side runs out of
        // canvas, so a label can never be clipped by the edge.
        const flip = sx + reach + textWidth > width - 2
        const x0 = flip ? sx - reach - textWidth : sx + reach
        const x1 = x0 + textWidth
        const y0 = sy - LABEL_LINE_HEIGHT / 2
        const y1 = sy + LABEL_LINE_HEIGHT / 2

        const collides = claimed.some(
          (box) => x0 < box.x1 && x1 > box.x0 && y0 < box.y1 && y1 > box.y0,
        )
        if (collides && !hovered) continue
        claimed.push({ x0, y0, x1, y1 })

        const presence = 0.14 + 0.86 * node.lit
        // Ramps in over the first stretch past the cutoff so a label appears by
        // fading up, not by popping into existence at full strength.
        const ramp = Math.max(0, Math.min(1, (depth - LABEL_DEPTH_CUTOFF) / 0.24))
        const alpha = hovered ? 1 : ramp * (0.3 + 0.7 * depth) * presence

        const channels = hovered ? node.channels : textChannels
        const leaderStart = flip ? sx - dotRadius - 2 : sx + dotRadius + 2
        const leaderEnd = flip
          ? leaderStart - LEADER_LENGTH
          : leaderStart + LEADER_LENGTH

        ctx.strokeStyle = `rgb(${channels}, ${(alpha * 0.45).toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(leaderStart, sy)
        ctx.lineTo(leaderEnd, sy)
        ctx.stroke()

        ctx.fillStyle = `rgb(${channels}, ${alpha.toFixed(3)})`
        ctx.fillText(node.name, x0, sy)

        if (hovered) {
          // A hairline under the name rather than a glow, which is the same move
          // the rest of the page makes when it wants to emphasise something.
          ctx.strokeStyle = `rgb(${node.channels}, 0.45)`
          ctx.beginPath()
          ctx.moveTo(x0, y1 - 1)
          ctx.lineTo(x1, y1 - 1)
          ctx.stroke()
        }
      }
    }

    /* ── Motion ─────────────────────────────────────────────────────────────── */

    /** Eases each node's `lit` toward whether it matches the current filter. */
    const advanceFilter = (dt: number) => {
      const active = filterRef.current
      // Framerate-independent exponential approach: at 30 fps and at 144 fps the
      // fade takes the same wall-clock time.
      const step = 1 - Math.exp(-dt / FILTER_FADE_TAU)

      for (const node of scene.nodes) {
        const target = active === 'all' || node.category === active ? 1 : 0
        node.lit += (target - node.lit) * step
        // Snap once the remainder is sub-pixel, so the loop is not carrying
        // seventeen never-quite-finished easings forever.
        if (Math.abs(target - node.lit) <= 0.002) node.lit = target
      }
    }

    let frame = 0
    let lastTimestamp = 0

    const tick = (timestamp: number) => {
      const dt = lastTimestamp
        ? Math.min((timestamp - lastTimestamp) / 1000, MAX_FRAME_SECONDS)
        : 0
      lastTimestamp = timestamp

      // A drag adds to the idle spin and bleeds off; it never replaces it, so the
      // sphere always returns to its resting rotation instead of stopping dead.
      scene.velocity *= Math.exp(-dt / DRAG_DECAY_TAU)
      if (!scene.dragging) scene.yaw += (AUTO_SPIN + scene.velocity) * dt

      advanceFilter(dt)
      draw()

      frame = requestAnimationFrame(tick)
    }

    /** Paints one still frame, with the filter fade already settled. */
    const paintStill = () => {
      const active = filterRef.current
      for (const node of scene.nodes) {
        node.lit = active === 'all' || node.category === active ? 1 : 0
      }
      draw()
    }

    let running = false

    const start = () => {
      if (running || reducedMotion) return
      running = true
      // Reset so the first frame after a pause computes dt = 0 rather than a gap
      // measured against whenever the loop last ran.
      lastTimestamp = 0
      frame = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (!running) return
      running = false
      cancelAnimationFrame(frame)
    }

    /* ── Pointer ────────────────────────────────────────────────────────────── */

    const nearestNode = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      const px = clientX - rect.left
      const py = clientY - rect.top

      const centerX = scene.width / 2
      const centerY = scene.height / 2
      const radius = sphereRadius(scene.width, scene.height)
      if (radius === 0) return -1

      const cosYaw = Math.cos(scene.yaw)
      const sinYaw = Math.sin(scene.yaw)
      const cosPitch = Math.cos(scene.pitch)
      const sinPitch = Math.sin(scene.pitch)

      let best = -1
      let bestDistance = Infinity

      scene.nodes.forEach((node, index) => {
        // Only the front hemisphere is hit-testable: picking a node hidden behind
        // the sphere would highlight a label the pointer is nowhere near.
        const rx = node.x * cosYaw - node.z * sinYaw
        const rz = node.x * sinYaw + node.z * cosYaw
        const ry = node.y * cosPitch - rz * sinPitch
        const rzz = node.y * sinPitch + rz * cosPitch
        if (rzz < 0) return

        const k = CAMERA_DISTANCE / (CAMERA_DISTANCE - rzz)
        const sx = centerX + rx * radius * k
        const sy = centerY + ry * radius * k
        const distance = Math.hypot(sx - px, sy - py)

        if (distance < HIT_RADIUS && distance < bestDistance) {
          bestDistance = distance
          best = index
        }
      })

      return best
    }

    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion) return
      scene.dragging = true
      scene.lastPointerX = event.clientX
      scene.lastPointerY = event.clientY
      scene.velocity = 0
      // Retire the "drag to spin" hint the moment the gesture is discovered.
      // Written straight to the DOM rather than held in state: this flips once,
      // for a decorative caption, and does not warrant re-rendering the section.
      wrap.dataset.touched = 'true'
      // Capture so a drag that leaves the canvas — or the window — still ends in a
      // pointerup this handler sees, rather than sticking in the dragging state.
      canvas.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (scene.dragging) {
        const dx = event.clientX - scene.lastPointerX
        const dy = event.clientY - scene.lastPointerY
        scene.lastPointerX = event.clientX
        scene.lastPointerY = event.clientY

        const span = Math.max(scene.width, 1)

        /*
         * Both deltas are subtracted, not added — the sphere follows the hand.
         *
         * This is not a style choice, it is the sign the projection demands. In
         * `project`, a point on the near face at (0, 0, 1) maps to
         * `rx = -sin(yaw)`, so *increasing* yaw sweeps the front of the sphere to
         * the **left**. Adding `dx` therefore drove the surface away from the
         * pointer: drag right, sphere goes left. Pitch has the same inversion —
         * `ry = -sin(pitch)` on that same point, so increasing pitch lifts the
         * front face up while the hand is moving down.
         *
         * Negating both makes the grabbed point track the cursor, which is what
         * every other draggable surface on a computer does.
         */
        scene.yaw -= (dx / span) * Math.PI * 2
        scene.pitch = Math.max(
          -MAX_PITCH,
          Math.min(MAX_PITCH, scene.pitch - (dy / span) * Math.PI),
        )
        // Carry the gesture's speed into the spin so releasing mid-flick coasts on
        // in the direction of the throw. Same sign as the yaw it feeds.
        scene.velocity = -(dx / span) * 26
        return
      }

      const hovered = nearestNode(event.clientX, event.clientY)
      if (hovered !== scene.hovered) {
        scene.hovered = hovered
        canvas.style.cursor = hovered === -1 ? 'grab' : 'pointer'
        if (reducedMotion) paintStill()
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!scene.dragging) return
      scene.dragging = false
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId)
      }
    }

    const onPointerLeave = () => {
      if (scene.hovered === -1) return
      scene.hovered = -1
      canvas.style.cursor = reducedMotion ? 'default' : 'grab'
      if (reducedMotion) paintStill()
    }

    /* ── Lifecycle ──────────────────────────────────────────────────────────── */

    const sizeObserver = new ResizeObserver(() => {
      resize()
      // Repaint immediately rather than waiting for the next frame, so a resize
      // never leaves a stretched or blank canvas — and so the still gets redrawn
      // at all under reduced motion, where there is no next frame.
      draw()
    })
    sizeObserver.observe(wrap)

    resize()

    // Off-screen and background tabs get no frames at all. A decorative sphere has
    // no business burning a phone battery three sections above the fold.
    let onScreen = false

    const syncRunning = () => {
      if (onScreen && !document.hidden) start()
      else stop()
    }

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) onScreen = entry.isIntersecting
        syncRunning()
      },
      { threshold: 0 },
    )
    visibilityObserver.observe(wrap)

    // `useTheme` writes `data-theme` to <html>; there is no event for that, so the
    // attribute itself is the signal. More direct than threading the theme down as
    // a prop that only this canvas would ever read.
    const themeObserver = new MutationObserver(() => {
      readTheme()
      if (reducedMotion) paintStill()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    document.addEventListener('visibilitychange', syncRunning)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)

    canvas.style.cursor = reducedMotion ? 'default' : 'grab'

    if (reducedMotion) {
      scene.yaw = STILL_YAW
      scene.pitch = STILL_PITCH
      paintStill()
      repaintRef.current = paintStill
    } else {
      repaintRef.current = null
    }

    return () => {
      stop()
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', syncRunning)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      repaintRef.current = null
    }
  }, [reducedMotion])

  // Publishes the new filter to the loop, then — under reduced motion, where
  // nothing is animating — paints the change by hand. With motion the running loop
  // reads `filterRef` on its next frame and eases into it.
  //
  // The write is here rather than during render because a ref mutated in the render
  // body is a real hazard: under a concurrent re-render that is thrown away, the
  // ref keeps the discarded value. One frame of latency is the correct price, and
  // at 60fps against a 160ms ease it is not observable.
  useEffect(() => {
    filterRef.current = filter
    repaintRef.current?.()
  }, [filter])

  return (
    <div className="globeWrap" ref={wrapRef}>
      {/*
        `aria-hidden` and no tabindex, on purpose. Every name drawn here is also a
        real term in the index below, so nothing is lost by hiding it — and a
        canvas that announced seventeen labels it cannot let you focus, read, or
        act on would be worse than one that stays quiet.
      */}
      <canvas ref={canvasRef} className="globeCanvas" aria-hidden="true" />

      {/* Decorative caption for a decorative control, hidden from assistive tech
          for the same reason the canvas is: there is nothing here to drag with a
          keyboard, so announcing the affordance would only mislead. */}
      <p className="globeHint" aria-hidden="true">
        Drag to spin
      </p>
    </div>
  )
}

export default SkillGlobe
