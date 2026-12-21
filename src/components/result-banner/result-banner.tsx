import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from '../icon'
import { cn } from '../../lib/cn'

export type ResultBannerTone = 'success' | 'error' | 'warning' | 'info'

export interface ResultBannerSummaryItem {
  label: string
  value: ReactNode
}

const bannerVariants = cva('flex w-full flex-col gap-3 rounded-am-lg border', {
  variants: {
    tone: {
      success: 'border-am-success/35 bg-am-success-surface text-am-foreground',
      error: 'border-am-danger/35 bg-am-danger-surface text-am-foreground',
      warning: 'border-am-warning/35 bg-am-warning-surface text-am-foreground',
      info: 'border-am-border bg-am-surface-muted text-am-foreground',
    },
    compact: {
      true: 'p-3.5 text-sm',
      false: 'p-4 sm:p-5 text-sm',
    },
  },
  defaultVariants: {
    tone: 'info',
    compact: false,
  },
})

const toneMeta: Record<
  ResultBannerTone,
  {
    iconClass: string
    badgeClass: string
    defaultStatusLabel: string
    Icon: typeof InfoIcon
  }
> = {
  success: {
    iconClass: 'text-am-success',
    badgeClass: 'border-am-success/30 bg-am-surface text-am-success',
    defaultStatusLabel: 'Success',
    Icon: CheckCircleIcon,
  },
  error: {
    iconClass: 'text-am-danger',
    badgeClass: 'border-am-danger/30 bg-am-surface text-am-danger',
    defaultStatusLabel: 'Error',
    Icon: AlertCircleIcon,
  },
  warning: {
    iconClass: 'text-am-warning',
    badgeClass: 'border-am-warning/30 bg-am-surface text-am-warning',
    defaultStatusLabel: 'Warning',
    Icon: AlertTriangleIcon,
  },
  info: {
    iconClass: 'text-am-primary',
    badgeClass: 'border-am-border bg-am-surface text-am-foreground',
    defaultStatusLabel: 'Info',
    Icon: InfoIcon,
  },
}

export interface ResultBannerProps extends VariantProps<typeof bannerVariants> {
  /** Semantic outcome tone. */
  tone?: ResultBannerTone
  /** Primary summary heading. */
  title: string
  /** Optional supporting explanation or next steps. */
  description?: ReactNode
  /** Optional non-color status text badge; defaults to the tone name when omitted if `showStatusBadge` is true. */
  statusLabel?: string
  /** Renders a visible status pill next to the title so status is never conveyed by color alone. */
  showStatusBadge?: boolean
  /** Optional key-value outcome metrics displayed in a definition list. */
  summaryItems?: readonly ResultBannerSummaryItem[]
  /** Optional custom icon overriding the default tone icon. */
  icon?: ReactNode
  /** Optional action buttons or links aligned below the summary. */
  actions?: ReactNode
  /** Optional callback for dismissing the banner. */
  onDismiss?: () => void
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  /** Reduces inner padding for dense layouts. */
  compact?: boolean
  className?: string
}

/**
 * Outcome summary banner for reporting operation results (success, error, warning, or info)
 * with optional structured metrics, follow-up actions, and dismiss control.
 */
export function ResultBanner({
  tone = 'info',
  title,
  description,
  statusLabel,
  showStatusBadge = false,
  summaryItems,
  icon,
  actions,
  onDismiss,
  dismissLabel = 'Dismiss banner',
  compact = false,
  className,
}: ResultBannerProps) {
  const { iconClass, badgeClass, defaultStatusLabel, Icon } = toneMeta[tone]
  const resolvedStatusLabel = statusLabel ?? defaultStatusLabel

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={cn(bannerVariants({ tone, compact }), className)}
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={cn('mt-0.5 shrink-0', iconClass)}>
          {icon ?? <Icon className="size-5" />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-base font-semibold text-am-foreground">{title}</h2>
            {showStatusBadge || statusLabel ? (
              <span
                className={cn(
                  'inline-flex items-center rounded-am-full border px-2 py-0.5 text-xs font-semibold',
                  badgeClass,
                )}
              >
                {resolvedStatusLabel}
              </span>
            ) : null}
          </div>

          {description ? <div className="mt-1 text-sm text-am-muted">{description}</div> : null}

          {summaryItems && summaryItems.length > 0 ? (
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 rounded-am-md border border-am-border/70 bg-am-surface/80 p-3 sm:grid-cols-3">
              {summaryItems.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-xs font-medium text-am-muted">{item.label}</dt>
                  <dd className="m-0 mt-0.5 text-sm font-semibold text-am-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {actions ? <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        {onDismiss ? (
          <button
            type="button"
            aria-label={dismissLabel}
            onClick={onDismiss}
            className="inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface hover:text-am-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
          >
            <CloseIcon aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
