import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type CaptionElement = 'figcaption' | 'caption' | 'p' | 'span'

export const captionVariants = cva('leading-relaxed', {
  variants: {
    align: {
      start: 'text-left',
      center: 'text-center',
      end: 'text-right',
    },
    size: {
      sm: 'text-xs',
      md: 'text-sm',
    },
    tone: {
      muted: 'text-am-muted',
      default: 'text-am-foreground',
    },
  },
  defaultVariants: {
    align: 'start',
    size: 'sm',
    tone: 'muted',
  },
})

export interface CaptionProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof captionVariants> {
  /** Semantic element to render (`figcaption` for figures, `caption` for tables, `p` or `span` for helpers). */
  as?: CaptionElement
  /** Optional emphasized prefix (e.g. `"Figure 1:"` or `"Table 2:"`). */
  label?: ReactNode
  /** Optional credit or source attribution appended after the caption text. */
  source?: ReactNode
  /** Controls CSS `caption-side` when rendered as a table `<caption>`. */
  placement?: 'top' | 'bottom'
  /** Keeps the caption accessible to screen readers while hiding it visually. */
  srOnly?: boolean
  children: ReactNode
}

/**
 * Accessible caption helper for `<figure>`, `<table>`, charts, and media
 * elements, supporting optional prefix labels, source attributions, and `srOnly` mode.
 */
export function Caption({
  as = 'figcaption',
  align = 'start',
  size = 'sm',
  tone = 'muted',
  placement = 'bottom',
  srOnly = false,
  label,
  source,
  children,
  className,
  ...props
}: CaptionProps) {
  const Component = as

  const elementSpacing =
    as === 'figcaption'
      ? 'mt-2 block'
      : as === 'caption'
        ? placement === 'top'
          ? 'caption-top pb-2.5'
          : 'caption-bottom pt-2.5'
        : as === 'p'
          ? 'm-0'
          : 'inline-block'

  return (
    <Component
      className={cn(
        srOnly ? 'sr-only' : cn(captionVariants({ align, size, tone }), elementSpacing),
        className,
      )}
      {...props}
    >
      {label ? <span className="mr-1.5 font-semibold text-am-foreground">{label}</span> : null}
      <span>{children}</span>
      {source ? <span className="ml-2 text-am-muted opacity-90">({source})</span> : null}
    </Component>
  )
}
