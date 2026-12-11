import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

const variants = {
  body: 'text-base leading-6',
  'body-small': 'text-sm leading-5',
  caption: 'text-xs leading-4 text-am-muted',
  eyebrow: 'text-xs font-semibold uppercase tracking-widest text-am-muted',
  'title-1': 'text-3xl font-bold leading-tight sm:text-4xl',
  'title-2': 'text-2xl font-semibold leading-tight sm:text-3xl',
  'title-3': 'text-xl font-semibold leading-snug',
} as const

const colors = {
  foreground: 'text-am-foreground',
  muted: 'text-am-muted',
  primary: 'text-am-primary',
  success: 'text-am-success',
  danger: 'text-am-danger',
} as const

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  variant?: keyof typeof variants
  color?: keyof typeof colors
  truncate?: boolean
}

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
      className={cn(variants[variant], colors[color], truncate && 'truncate', className)}
      {...props}
    >
      {children}
    </Component>
  )
}
