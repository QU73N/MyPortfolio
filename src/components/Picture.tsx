import type { ImgHTMLAttributes } from 'react'

/**
 * One image, in every format that is worth shipping for it.
 *
 * `avif` and `webp` are optional because `tools/optimize-images.sh` only keeps a
 * modern encoding when it actually beats the original. That is not a theoretical
 * guard: `streamvault.png` is a flat-colour interface screenshot that PNG stores
 * in 10 KB, while AVIF needs 30 KB for the same pixels. A browser picks the first
 * source it understands, so listing an AVIF unconditionally would have tripled
 * the cost of that one image.
 *
 * `width` and `height` describe `src` — the fallback, and the file the `<img>`
 * element itself points at. They must be the real intrinsic size: the layout
 * reserves the box from them before any bytes arrive, so a wrong value shows up
 * as a layout shift rather than a silent no-op.
 */
export type ImageSource = {
  avif?: string
  webp?: string
  src: string
  width: number
  height: number
}

type PictureProps = {
  source: ImageSource
  /** Required, not optional — an image with no alt text is a bug, not a choice. */
  alt: string
  className?: string
  loading?: ImgHTMLAttributes<HTMLImageElement>['loading']
  fetchPriority?: ImgHTMLAttributes<HTMLImageElement>['fetchPriority']
}

/**
 * Renders an `ImageSource` as a `<picture>`, best format first.
 *
 * The wrapper is `display: contents` (see `base.css`), so it produces no box of
 * its own and the `<img>` keeps participating in the parent's layout exactly as
 * it did before being wrapped. That matters more than it sounds: the education
 * carousel sizes its image with `height: 100%`, which resolves against the
 * containing block — an inline `<picture>` in between would have left it with no
 * definite height to resolve against and collapsed the card.
 *
 * `decoding="async"` is set on every instance because none of these images are
 * ever worth blocking a paint for.
 */
function Picture({ source, alt, className, loading = 'lazy', fetchPriority }: PictureProps) {
  return (
    <picture>
      {source.avif && <source srcSet={source.avif} type="image/avif" />}
      {source.webp && <source srcSet={source.webp} type="image/webp" />}
      <img
        src={source.src}
        alt={alt}
        className={className}
        width={source.width}
        height={source.height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
      />
    </picture>
  )
}

export default Picture
