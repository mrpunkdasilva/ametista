import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { typographyColors, type TypographyColor } from '../typography'

export const headingVariants = {
  'title-1': 'text-3xl font-bold leading-tight sm:text-4xl',
  'title-2': 'text-2xl font-semibold leading-tight sm:text-3xl',
  'title-3': 'text-xl font-semibold leading-snug',
  body: 'text-base leading-6',
  'body-small': 'text-sm leading-5',
  caption: 'text-xs leading-4 text-am-muted',
  eyebrow: 'text-xs font-semibold uppercase tracking-widest text-am-muted',
} as const

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel
  variant?: keyof typeof headingVariants
  color?: TypographyColor
  truncate?: boolean
}

const defaultVariantByLevel: Record<HeadingLevel, keyof typeof headingVariants> = {
  1: 'title-1',
  2: 'title-2',
  3: 'title-3',
  4: 'body',
  5: 'body-small',
  6: 'eyebrow',
}

/** Semantic heading primitive rendering `<h1>` through `<h6>`. */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, variant, color = 'foreground', truncate = false, className, children, ...props },
  ref,
) {
  const Tag = `h${level}` as const
  const resolvedVariant = variant ?? defaultVariantByLevel[level]

  return (
    <Tag
      ref={ref}
      className={cn(
        'font-am-display',
        headingVariants[resolvedVariant],
        typographyColors[color],
        truncate && 'truncate',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
})
