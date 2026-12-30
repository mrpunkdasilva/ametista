import { cva, type VariantProps } from 'class-variance-authority'
import {
  forwardRef,
  useCallback,
  useEffect,
  useState,
  type ImgHTMLAttributes,
  type ReactEventHandler,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'
import type { AspectRatioPreset } from '../aspect-ratio'

export const imgVariants = cva('block max-w-full', {
  variants: {
    fit: {
      cover: 'object-cover',
      contain: 'object-contain',
      fill: 'object-fill',
      none: 'object-none',
      'scale-down': 'object-scale-down',
    },
    radius: {
      none: 'rounded-none',
      sm: 'rounded-am-sm',
      md: 'rounded-am-md',
      lg: 'rounded-am-lg',
      full: 'rounded-am-full',
    },
  },
  defaultVariants: {
    fit: 'cover',
    radius: 'none',
  },
})

function normalizeAspectRatio(ratio: AspectRatioPreset | number | `${number}/${number}`): string {
  if (typeof ratio === 'number') {
    return Number.isFinite(ratio) && ratio > 0 ? String(ratio) : '16 / 9'
  }

  const parts = ratio.split('/')
  if (parts.length === 2) {
    const width = Number(parts[0]?.trim())
    const height = Number(parts[1]?.trim())
    if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
      return `${width} / ${height}`
    }
  }

  return '16 / 9'
}

export interface ImgProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>, VariantProps<typeof imgVariants> {
  /** Image source URL. */
  src?: string
  /** Optional intrinsic aspect ratio (e.g. `'16/9'`, `'4/3'`, or `1.5`). */
  aspectRatio?: AspectRatioPreset | number | `${number}/${number}`
  /** Fallback image URL or custom ReactNode rendered when `src` is missing or fails to load. */
  fallback?: string | ReactNode
  /** Displays an animated skeleton placeholder while the image is loading. */
  skeleton?: boolean
  /** Controlled loading state; forces the skeleton placeholder when `true`. */
  isLoading?: boolean
  /** Additional classes for the wrapper element when `skeleton` is enabled. */
  wrapperClassName?: string
}

/**
 * Design-system image wrapper supporting aspect ratio, object-fit, radius,
 * fallback content/URLs, and optional loading skeleton.
 */
export const Img = forwardRef<HTMLImageElement, ImgProps>(function Img(
  {
    src,
    alt = '',
    aspectRatio,
    fit = 'cover',
    radius = 'none',
    fallback,
    skeleton = false,
    isLoading,
    loading,
    onLoad,
    onError,
    style,
    className,
    wrapperClassName,
    ...props
  },
  ref,
) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined)
  const [fallbackUrlFailed, setFallbackUrlFailed] = useState(false)
  const [loadedSrc, setLoadedSrc] = useState<string | undefined>(undefined)

  useEffect(() => {
    setFailedSrc(undefined)
    setFallbackUrlFailed(false)
  }, [src, fallback])

  const hasSrcError = !src || failedSrc === src
  const stringFallback = typeof fallback === 'string' ? fallback : undefined
  const nodeFallback = typeof fallback !== 'string' && fallback !== undefined ? fallback : undefined

  const resolvedSrc = hasSrcError ? (fallbackUrlFailed ? undefined : stringFallback) : src
  const showNodeFallback =
    (hasSrcError && Boolean(nodeFallback)) || (!resolvedSrc && Boolean(nodeFallback))

  const normalizedRatio = aspectRatio !== undefined ? normalizeAspectRatio(aspectRatio) : undefined
  const mergedStyle = normalizedRatio ? { aspectRatio: normalizedRatio, ...style } : style

  const resolvedLoading = loading ?? (skeleton ? 'eager' : 'lazy')

  const setImgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
      if (node && node.complete && node.naturalWidth > 0 && resolvedSrc) {
        setLoadedSrc(resolvedSrc)
      }
    },
    [ref, resolvedSrc],
  )

  const handleLoad: ReactEventHandler<HTMLImageElement> = (event) => {
    setLoadedSrc(resolvedSrc)
    onLoad?.(event)
  }

  const handleError: ReactEventHandler<HTMLImageElement> = (event) => {
    if (!hasSrcError) {
      setFailedSrc(src)
    } else if (stringFallback && !fallbackUrlFailed) {
      setFallbackUrlFailed(true)
    }
    onError?.(event)
  }

  const showSkeleton =
    Boolean(isLoading) ||
    (skeleton && !showNodeFallback && Boolean(resolvedSrc) && loadedSrc !== resolvedSrc)

  if (showNodeFallback) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        style={mergedStyle}
        className={cn(
          'flex items-center justify-center overflow-hidden bg-am-surface-muted text-am-muted',
          imgVariants({ fit, radius }),
          aspectRatio !== undefined && 'w-full',
          className,
        )}
      >
        {nodeFallback}
      </div>
    )
  }

  const imgElement = (
    <img
      ref={setImgRef}
      src={resolvedSrc}
      alt={alt}
      loading={resolvedLoading}
      onLoad={handleLoad}
      onError={handleError}
      style={mergedStyle}
      className={cn(
        imgVariants({ fit, radius }),
        aspectRatio !== undefined && 'w-full',
        showSkeleton && 'opacity-0',
        className,
      )}
      {...props}
    />
  )

  if (!skeleton && !isLoading) {
    return imgElement
  }

  return (
    <div
      style={normalizedRatio ? { aspectRatio: normalizedRatio } : undefined}
      className={cn(
        'relative overflow-hidden',
        imgVariants({ radius }),
        aspectRatio !== undefined && 'w-full',
        wrapperClassName,
      )}
    >
      {showSkeleton ? (
        <div
          aria-hidden="true"
          data-testid="img-skeleton"
          className={cn(
            'absolute inset-0 animate-pulse bg-am-surface-muted',
            imgVariants({ radius }),
          )}
        />
      ) : null}
      {imgElement}
    </div>
  )
})

export interface PictureSource {
  srcSet: string
  media?: string
  type?: string
  sizes?: string
}

export interface PictureProps extends ImgProps {
  /** Responsive `<source>` definitions rendered inside `<picture>`. */
  sources?: PictureSource[]
  /** Optional classes applied to the outer `<picture>` element. */
  pictureClassName?: string
  /** Optional custom children (e.g. manual `<source>` and `<Img>`). */
  children?: ReactNode
}

/**
 * Responsive `<picture>` wrapper pairing `<source>` art-direction/format entries with `<Img>`.
 */
export const Picture = forwardRef<HTMLImageElement, PictureProps>(function Picture(
  { sources, pictureClassName, children, ...imgProps },
  ref,
) {
  return (
    <picture className={cn('block', pictureClassName)}>
      {sources?.map((source, index) => (
        <source
          key={`${source.srcSet}-${source.media ?? index}`}
          srcSet={source.srcSet}
          media={source.media}
          type={source.type}
          sizes={source.sizes}
        />
      ))}
      {children ?? <Img ref={ref} {...imgProps} />}
    </picture>
  )
})
