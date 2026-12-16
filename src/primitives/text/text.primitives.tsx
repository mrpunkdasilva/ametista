import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { typographyColors, type TypographyColor } from '../typography'

export const textVariants = {
  body: 'text-base leading-6',
  'body-small': 'text-sm leading-5',
  caption: 'text-xs leading-4 text-am-muted',
  eyebrow: 'text-xs font-semibold uppercase tracking-widest text-am-muted',
} as const

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  variant?: keyof typeof textVariants
  color?: TypographyColor
  truncate?: boolean
}

/** Semantic `<p>` typography primitive for body copy, captions, and eyebrow labels. */
export const Text = forwardRef<HTMLParagraphElement, TextProps>(function Text(
  { variant = 'body', color = 'foreground', truncate = false, className, children, ...props },
  ref,
) {
  return (
    <p
      ref={ref}
      className={cn(
        textVariants[variant],
        typographyColors[color],
        truncate && 'truncate',
        className,
      )}
      {...props}
    >
      {children}
    </p>
  )
})
