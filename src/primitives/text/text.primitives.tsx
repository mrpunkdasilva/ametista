import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { typographyColors, type TypographyColor } from '../typography'

export const textVariants = {
  body: 'text-base leading-6',
  'body-small': 'text-sm leading-5',
  caption: 'text-xs leading-4 text-am-muted',
  eyebrow: 'text-xs font-semibold uppercase tracking-widest text-am-muted',
} as const

export type TextElement = 'p' | 'span' | 'strong' | 'em' | 'small'

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextElement
  variant?: keyof typeof textVariants
  color?: TypographyColor
  truncate?: boolean
}

/** Semantic typographic primitive defaulting to `<p>` for body copy, captions, and eyebrow labels. */
export function Text({
  as: Component = 'p',
  variant = 'body',
  color = 'foreground',
  truncate = false,
  className,
  children,
  ...props
}: TextProps) {
  return (
    <Component
      className={cn(
        textVariants[variant],
        typographyColors[color],
        truncate && 'truncate',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
