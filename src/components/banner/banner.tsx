import { cva, type VariantProps } from 'class-variance-authority'
import { useState, type ReactNode } from 'react'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from '../icon'
import { cn } from '../../lib/cn'

const bannerVariants = cva(
  'flex w-full items-start justify-between gap-3 border-y px-4 py-3 text-sm sm:items-center sm:px-6',
  {
    variants: {
      tone: {
        neutral: 'border-am-border bg-am-surface-muted text-am-foreground',
        info: 'border-am-primary/25 bg-am-secondary text-am-secondary-fg',
        success: 'border-am-success/30 bg-am-success-surface text-am-success',
        warning: 'border-am-warning/30 bg-am-warning-surface text-am-warning',
        danger: 'border-am-danger/30 bg-am-danger-surface text-am-danger',
      },
      appearance: {
        soft: '',
        solid: '',
      },
      sticky: {
        true: 'sticky top-0 z-30',
        false: '',
      },
    },
    compoundVariants: [
      {
        tone: 'neutral',
        appearance: 'solid',
        class: 'border-am-foreground bg-am-foreground text-am-background',
      },
      {
        tone: 'info',
        appearance: 'solid',
        class: 'border-am-primary bg-am-primary text-am-primary-fg',
      },
      {
        tone: 'success',
        appearance: 'solid',
        class: 'border-y-2 border-am-success bg-am-success-surface text-am-success',
      },
      {
        tone: 'warning',
        appearance: 'solid',
        class: 'border-y-2 border-am-warning bg-am-warning-surface text-am-warning',
      },
      {
        tone: 'danger',
        appearance: 'solid',
        class: 'border-y-2 border-am-danger bg-am-danger-surface text-am-danger',
      },
    ],
    defaultVariants: {
      tone: 'info',
      appearance: 'soft',
      sticky: false,
    },
  },
)

export type BannerTone = NonNullable<VariantProps<typeof bannerVariants>['tone']>

export interface BannerProps extends VariantProps<typeof bannerVariants> {
  /** Optional bold headline summarizing the status or announcement. */
  title?: string
  /** Detailed contextual message content. */
  children?: ReactNode
  /** Leading icon element; defaults to a semantic icon for the tone, or `false` to hide. */
  icon?: ReactNode | false
  /** Optional trailing action such as a link or button. */
  action?: ReactNode
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Shows a dismiss button and allows closing the banner. */
  dismissible?: boolean
  /** Callback invoked when the user dismisses the banner. */
  onDismiss?: () => void
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  /** ARIA live/landmark role override. Defaults to `'alert'` for danger and `'status'` otherwise. */
  role?: 'status' | 'alert' | 'region'
  /** Optional accessible label, useful when `role="region"`. */
  'aria-label'?: string
  className?: string
}

function DefaultToneIcon({ tone }: { tone: BannerTone }) {
  switch (tone) {
    case 'success':
      return <CheckCircleIcon aria-hidden="true" className="size-5 shrink-0" />
    case 'warning':
      return <AlertTriangleIcon aria-hidden="true" className="size-5 shrink-0" />
    case 'danger':
      return <AlertCircleIcon aria-hidden="true" className="size-5 shrink-0" />
    case 'neutral':
    case 'info':
      return <InfoIcon aria-hidden="true" className="size-5 shrink-0" />
  }
}

/**
 * Full-width contextual status banner with semantic live-region roles,
 * multi-skin contrast safety, and optional dismissal.
 */
export function Banner({
  tone = 'info',
  appearance = 'soft',
  sticky = false,
  title,
  children,
  icon,
  action,
  open,
  defaultOpen = true,
  dismissible,
  onDismiss,
  dismissLabel = 'Dismiss banner',
  role,
  'aria-label': ariaLabel,
  className,
}: BannerProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isOpen = open !== undefined ? open : internalOpen

  if (!isOpen) return null

  const resolvedTone = tone ?? 'info'
  const showDismiss = dismissible ?? Boolean(onDismiss)
  const resolvedRole = role ?? (resolvedTone === 'danger' ? 'alert' : 'status')

  const handleDismiss = () => {
    if (open === undefined) {
      setInternalOpen(false)
    }
    onDismiss?.()
  }

  return (
    <div
      role={resolvedRole}
      aria-label={ariaLabel}
      className={cn(bannerVariants({ tone: resolvedTone, appearance, sticky }), className)}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        {icon !== false ? (
          <span aria-hidden="true" className="mt-0.5 inline-flex shrink-0 sm:mt-0">
            {icon ?? <DefaultToneIcon tone={resolvedTone} />}
          </span>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-2">
          {title ? <p className="m-0 font-semibold">{title}</p> : null}
          {children ? <div className="min-w-0">{children}</div> : null}
        </div>
      </div>

      {action || showDismiss ? (
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {showDismiss ? (
            <button
              type="button"
              aria-label={dismissLabel}
              onClick={handleDismiss}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-am-md transition-colors hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
            >
              <CloseIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
