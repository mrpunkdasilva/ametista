import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const textVariants = cva('', {
  variants: {
    variant: {
      display: 'font-am-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl',
      h1: 'font-am-display text-2xl font-bold leading-tight sm:text-3xl',
      h2: 'font-am-display text-xl font-semibold leading-snug sm:text-2xl',
      h3: 'font-am-display text-lg font-semibold leading-snug',
      h4: 'font-am-display text-base font-semibold leading-snug',
      lead: 'text-lg leading-7',
      body: 'text-base leading-6',
      'body-sm': 'text-sm leading-5',
      caption: 'text-xs leading-4',
      overline: 'text-xs font-semibold uppercase tracking-widest leading-4',
      code: 'font-am-mono text-sm leading-5',
    },
    tone: {
      default: 'text-am-foreground',
      muted: 'text-am-muted',
      primary: 'text-am-primary',
      secondary: 'text-am-secondary-fg',
      success: 'text-am-success',
      warning: 'text-am-warning',
      danger: 'text-am-danger',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
    },
    font: {
      sans: 'font-am-sans',
      display: 'font-am-display',
      mono: 'font-am-mono',
    },
  },
  defaultVariants: {
    variant: 'body',
    tone: 'default',
  },
})

const lineClampClasses = {
  1: 'line-clamp-1',
  2: 'line-clamp-2',
  3: 'line-clamp-3',
  4: 'line-clamp-4',
} as const

export type TextVariant = NonNullable<VariantProps<typeof textVariants>['variant']>
export type TextTone = NonNullable<VariantProps<typeof textVariants>['tone']>

export interface TextOwnProps<E extends ElementType = 'p'> extends VariantProps<
  typeof textVariants
> {
  /** Polymorphic HTML element or React component to render. Defaults to `'p'`. */
  as?: E
  /** Truncates text to a single line with an ellipsis. */
  truncate?: boolean
  /** Enables `font-variant-numeric: tabular-nums` to prevent layout jitter on live values. */
  tabularNums?: boolean
  /** Clamps multi-line text to 1–4 visible lines. */
  lineClamp?: 1 | 2 | 3 | 4
  className?: string
  children?: ReactNode
}

export type TextProps<E extends ElementType = 'p'> = TextOwnProps<E> &
  Omit<ComponentPropsWithRef<E>, keyof TextOwnProps<E>>

/**
 * Polymorphic typographic component decoupling visual scale and semantic `--am-*` token tones
 * from the underlying HTML element (`p`, `span`, `h1`–`h6`, `label`, `time`, `code`, etc.).
 */
export function Text<E extends ElementType = 'p'>({
  as,
  variant = 'body',
  tone = 'default',
  weight,
  align,
  font,
  truncate = false,
  tabularNums = false,
  lineClamp,
  className,
  children,
  ...props
}: TextProps<E>) {
  const Component: ElementType = as ?? 'p'

  return (
    <Component
      className={cn(
        textVariants({ variant, tone, weight, align, font }),
        truncate && 'truncate',
        tabularNums && 'tabular-nums',
        lineClamp !== undefined && lineClampClasses[lineClamp],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
