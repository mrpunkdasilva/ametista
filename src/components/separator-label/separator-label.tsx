import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const separatorLabelBadgeVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        text: 'px-1',
        pill: 'rounded-am-full border border-am-border bg-am-surface px-3 py-1 shadow-am-sm',
        badge: 'rounded-am-full px-2.5 py-1 font-semibold',
      },
      tone: {
        neutral: 'text-am-muted',
        primary: 'text-am-secondary-fg',
        success: 'text-am-success',
        warning: 'text-am-warning',
        danger: 'text-am-danger',
      },
    },
    compoundVariants: [
      { variant: 'badge', tone: 'neutral', class: 'bg-am-surface-muted text-am-foreground' },
      { variant: 'badge', tone: 'primary', class: 'bg-am-secondary text-am-secondary-fg' },
      { variant: 'badge', tone: 'success', class: 'bg-am-success-surface text-am-success' },
      { variant: 'badge', tone: 'warning', class: 'bg-am-warning-surface text-am-warning' },
      { variant: 'badge', tone: 'danger', class: 'bg-am-danger-surface text-am-danger' },
      {
        variant: 'pill',
        tone: 'primary',
        class: 'border-am-surface-selected-border bg-am-surface-selected',
      },
      { variant: 'pill', tone: 'success', class: 'border-am-success/30 bg-am-success-surface' },
      { variant: 'pill', tone: 'warning', class: 'border-am-warning/30 bg-am-warning-surface' },
      { variant: 'pill', tone: 'danger', class: 'border-am-danger/30 bg-am-danger-surface' },
    ],
    defaultVariants: {
      variant: 'text',
      tone: 'neutral',
    },
  },
)

export interface SeparatorLabelProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof separatorLabelBadgeVariants> {
  /** Text or badge content displayed along the separator line. */
  label?: ReactNode
  /** Alternative slot for custom badge or label content. */
  children?: ReactNode
  /** Horizontal placement of the label along the divider line. */
  align?: 'center' | 'start' | 'end'
  /** Marks the separator as purely decorative (`aria-hidden="true"`). */
  decorative?: boolean
}

/**
 * Horizontal divider with a centered (or aligned) text or badge label.
 */
export function SeparatorLabel({
  label,
  children,
  variant = 'text',
  tone = 'neutral',
  align = 'center',
  decorative = false,
  className,
  ...props
}: SeparatorLabelProps) {
  const content = children ?? label

  return (
    <div
      role={decorative ? 'presentation' : 'separator'}
      aria-orientation={decorative ? undefined : 'horizontal'}
      aria-hidden={decorative || undefined}
      className={cn('flex w-full items-center gap-3', className)}
      {...props}
    >
      {align !== 'start' ? (
        <span
          aria-hidden="true"
          className={cn('h-px bg-am-border', align === 'end' ? 'flex-1' : 'flex-1')}
        />
      ) : null}
      {content !== undefined && content !== null ? (
        <span className={separatorLabelBadgeVariants({ variant, tone })}>{content}</span>
      ) : null}
      {align !== 'end' ? <span aria-hidden="true" className="h-px flex-1 bg-am-border" /> : null}
    </div>
  )
}
