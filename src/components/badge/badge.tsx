import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-am-full px-2.5 py-1 text-xs font-semibold',
  {
    variants: {
      tone: {
        neutral: 'bg-am-surface-muted text-am-foreground',
        primary: 'bg-am-secondary text-am-secondary-fg',
        success: 'bg-am-success-surface text-am-success',
        warning: 'bg-am-warning-surface text-am-warning',
        danger: 'bg-am-danger-surface text-am-danger',
      },
      appearance: {
        soft: '',
        outline: 'border border-current bg-transparent',
        solid: '',
      },
    },
    compoundVariants: [
      { tone: 'primary', appearance: 'solid', class: 'bg-am-primary text-am-primary-fg' },
      { tone: 'danger', appearance: 'solid', class: 'bg-am-danger text-white' },
      { tone: 'success', appearance: 'solid', class: 'bg-am-success text-white' },
    ],
    defaultVariants: {
      tone: 'neutral',
      appearance: 'soft',
    },
  },
)

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({
  tone = 'neutral',
  appearance = 'soft',
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, appearance }), className)} {...props}>
      {children}
    </span>
  )
}
