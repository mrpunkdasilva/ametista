import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export const headingVariants = cva('m-0 font-am-display', {
  variants: {
    size: {
      display: 'text-4xl font-bold tracking-tight leading-[1.1] sm:text-5xl',
      '2xl': 'text-3xl font-bold tracking-tight leading-tight sm:text-4xl',
      xl: 'text-2xl font-semibold tracking-tight leading-tight sm:text-3xl',
      lg: 'text-xl font-semibold leading-snug',
      md: 'text-lg font-semibold leading-snug',
      sm: 'text-base font-semibold leading-6',
      xs: 'text-xs font-semibold uppercase tracking-widest leading-5',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    color: {
      foreground: 'text-am-foreground',
      muted: 'text-am-muted',
      primary: 'text-am-primary',
      success: 'text-am-success',
      warning: 'text-am-warning',
      danger: 'text-am-danger',
      inherit: 'text-inherit',
    },
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
    },
  },
  defaultVariants: {
    color: 'foreground',
  },
})

export type HeadingSize = NonNullable<VariantProps<typeof headingVariants>['size']>

const defaultSizeByTag: Record<HeadingTag, HeadingSize> = {
  h1: '2xl',
  h2: 'xl',
  h3: 'lg',
  h4: 'md',
  h5: 'sm',
  h6: 'xs',
}

export interface HeadingProps
  extends Omit<HTMLAttributes<HTMLHeadingElement>, 'color'>, VariantProps<typeof headingVariants> {
  /** Semantic heading element (`h1`-`h6`). Takes precedence over `level` when both are provided. */
  as?: HeadingTag
  /** Numeric heading level (`1`-`6`) used when `as` is omitted. Defaults to `2`. */
  level?: HeadingLevel
  /** Truncates overflowing single-line text with an ellipsis. */
  truncate?: boolean
  /** Applies CSS `text-wrap: balance` to distribute multi-line headings evenly. */
  balance?: boolean
}

/**
 * Polymorphic semantic heading (`<h1>`–`<h6>`) with a decoupled typographic scale
 * so visual hierarchy never forces skipped document outline levels.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  {
    as,
    level = 2,
    size,
    weight,
    color = 'foreground',
    align,
    truncate = false,
    balance = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const Tag: HeadingTag = as ?? (`h${level}` as HeadingTag)
  const resolvedSize = size ?? defaultSizeByTag[Tag]

  return (
    <Tag
      ref={ref}
      className={cn(
        headingVariants({ size: resolvedSize, weight, color, align }),
        truncate && 'truncate',
        balance && 'text-balance',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
})
