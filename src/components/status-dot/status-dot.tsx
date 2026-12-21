import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type StatusDotStatus = 'online' | 'degraded' | 'offline' | 'busy' | 'idle'

const statusContainerVariants = cva('inline-flex items-center font-medium', {
  variants: {
    size: {
      sm: 'gap-1.5 text-xs',
      md: 'gap-2 text-sm',
      lg: 'gap-2.5 text-base',
    },
    appearance: {
      plain: 'text-am-foreground',
      pill: 'rounded-am-full border px-2.5 py-0.5',
    },
    status: {
      online: '',
      degraded: '',
      offline: '',
      busy: '',
      idle: '',
    },
  },
  compoundVariants: [
    {
      appearance: 'pill',
      status: 'online',
      class: 'border-am-success/30 bg-am-success-surface text-am-success',
    },
    {
      appearance: 'pill',
      status: 'degraded',
      class: 'border-am-warning/30 bg-am-warning-surface text-am-warning',
    },
    {
      appearance: 'pill',
      status: 'offline',
      class: 'border-am-danger/30 bg-am-danger-surface text-am-danger',
    },
    {
      appearance: 'pill',
      status: 'busy',
      class: 'border-am-primary/30 bg-am-secondary text-am-secondary-fg',
    },
    {
      appearance: 'pill',
      status: 'idle',
      class: 'border-am-border bg-am-surface-muted text-am-muted',
    },
  ],
  defaultVariants: {
    size: 'md',
    appearance: 'plain',
    status: 'online',
  },
})

const dotSizeVariants = cva('relative inline-flex shrink-0 items-center justify-center', {
  variants: {
    size: {
      sm: 'size-2',
      md: 'size-2.5',
      lg: 'size-3',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const dotColorByStatus: Record<StatusDotStatus, string> = {
  online: 'bg-am-success',
  degraded: 'bg-am-warning',
  offline: 'bg-am-danger',
  busy: 'bg-am-primary',
  idle: 'bg-am-muted',
}

const defaultStatusLabels: Record<StatusDotStatus, string> = {
  online: 'Online',
  degraded: 'Degraded',
  offline: 'Offline',
  busy: 'Busy',
  idle: 'Idle',
}

export interface StatusDotProps
  extends
    HTMLAttributes<HTMLSpanElement>,
    Omit<VariantProps<typeof statusContainerVariants>, 'status'> {
  /** Health or availability state represented by the indicator. Defaults to `'online'`. */
  status?: StatusDotStatus
  /** Visible status text paired with the indicator so color is never the sole cue. */
  label?: string
  /** Enables a subtle animated pulse halo around the dot. Defaults to `false`. */
  pulse?: boolean
  /** Marks the indicator as a polite live region (`role="status"`) for dynamic status updates. */
  live?: boolean
}

/**
 * Accessible live/health status indicator pairing a semantic dot with a visible text label.
 */
export function StatusDot({
  status = 'online',
  label,
  size = 'md',
  appearance = 'plain',
  pulse = false,
  live = false,
  className,
  ...props
}: StatusDotProps) {
  const resolvedLabel = label ?? defaultStatusLabels[status]
  const dotColor = dotColorByStatus[status]

  return (
    <span
      role={live ? 'status' : undefined}
      aria-live={live ? 'polite' : undefined}
      aria-atomic={live ? true : undefined}
      className={cn(statusContainerVariants({ size, appearance, status }), className)}
      {...props}
    >
      <span aria-hidden="true" className={dotSizeVariants({ size })}>
        {pulse ? (
          <span
            className={cn(
              'absolute inline-flex size-full motion-safe:animate-ping rounded-am-full opacity-75',
              dotColor,
            )}
          />
        ) : null}
        <span className={cn('relative inline-flex size-full rounded-am-full', dotColor)} />
      </span>
      <span>{resolvedLabel}</span>
    </span>
  )
}
