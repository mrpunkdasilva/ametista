import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type AspectRatioPreset = '1/1' | '4/3' | '3/2' | '16/9' | '21/9' | '9/16' | '4/5'

const aspectRatioVariants = cva(
  'relative w-full overflow-hidden [&>iframe]:h-full [&>iframe]:w-full [&>iframe]:border-0 [&>img]:block [&>img]:h-full [&>img]:w-full [&>picture]:block [&>picture]:h-full [&>picture]:w-full [&>picture>img]:block [&>picture>img]:h-full [&>picture>img]:w-full [&>video]:block [&>video]:h-full [&>video]:w-full',
  {
    variants: {
      radius: {
        none: 'rounded-none',
        sm: 'rounded-am-sm',
        md: 'rounded-am-md',
        lg: 'rounded-am-lg',
        full: 'rounded-am-full',
      },
      background: {
        none: 'bg-transparent',
        muted: 'bg-am-surface-muted',
        surface: 'bg-am-surface',
      },
      objectFit: {
        cover: '[&>img]:object-cover [&>picture>img]:object-cover [&>video]:object-cover',
        contain: '[&>img]:object-contain [&>picture>img]:object-contain [&>video]:object-contain',
        fill: '[&>img]:object-fill [&>picture>img]:object-fill [&>video]:object-fill',
        none: '[&>img]:object-none [&>picture>img]:object-none [&>video]:object-none',
      },
    },
    defaultVariants: {
      radius: 'md',
      background: 'muted',
      objectFit: 'cover',
    },
  },
)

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

export interface AspectRatioProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof aspectRatioVariants> {
  /** Intrinsic width-to-height ratio (e.g. `'16/9'`, `'4/3'`, or `1.5`) reserved to prevent CLS. */
  ratio?: AspectRatioPreset | number | `${number}/${number}`
  /** Semantic HTML container element. */
  as?: 'div' | 'figure' | 'section'
}

/**
 * CLS-safe media container that reserves intrinsic layout dimensions before
 * images, videos, or embeds finish loading.
 */
export function AspectRatio({
  ratio = '16/9',
  radius = 'md',
  background = 'muted',
  objectFit = 'cover',
  as: Component = 'div',
  style,
  className,
  children,
  ...props
}: AspectRatioProps) {
  const normalizedRatio = normalizeAspectRatio(ratio)

  return (
    <Component
      style={{ aspectRatio: normalizedRatio, ...style }}
      className={cn(aspectRatioVariants({ radius, background, objectFit }), className)}
      {...props}
    >
      {children}
    </Component>
  )
}
