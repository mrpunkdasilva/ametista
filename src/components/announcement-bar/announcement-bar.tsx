import { cva, type VariantProps } from 'class-variance-authority'
import { useState, type ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BellIcon,
  CheckCircleIcon,
  CloseIcon,
  ExternalLinkIcon,
  InfoIcon,
} from '../icon'

export type AnnouncementBarTone = 'primary' | 'neutral' | 'info' | 'warning' | 'success'

const announcementBarVariants = cva(
  'flex min-h-11 w-full items-center justify-between gap-3 border-b px-4 py-2 text-sm transition-colors',
  {
    variants: {
      tone: {
        primary: 'border-am-primary-active/30 bg-am-primary text-am-primary-fg',
        neutral: 'border-am-border bg-am-surface-muted text-am-foreground',
        info: 'border-am-border bg-am-secondary text-am-secondary-fg',
        warning: 'border-am-warning/35 bg-am-warning-surface text-am-warning',
        success: 'border-am-success/35 bg-am-success-surface text-am-success',
      },
    },
    defaultVariants: {
      tone: 'primary',
    },
  },
)

export interface AnnouncementBarProps extends VariantProps<typeof announcementBarVariants> {
  /** Announcement message content displayed inside the bar. */
  message: ReactNode
  /** Optional short badge label rendered before the message (e.g. "New"). */
  badge?: string
  /** Optional leading icon override. Set to `null` to omit the default icon. */
  icon?: ReactNode | null
  /** Optional link URL for a trailing call-to-action. */
  href?: string
  /** Label for the link rendered when `href` is provided. */
  actionLabel?: string
  /** Opens the `href` link in a new tab with safe rel attributes and screen-reader hint. */
  external?: boolean
  /** Custom trailing action slot rendered instead of or alongside `href`. */
  action?: ReactNode
  /** Visual and semantic tone for the announcement bar. */
  tone?: AnnouncementBarTone
  /** Allows the user to dismiss the announcement bar. */
  dismissible?: boolean
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void
  /** Callback fired when the dismiss button is clicked. */
  onDismiss?: () => void
  /** Accessible label for the announcement region landmark. */
  label?: string
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  /** Plain-text announcement override for the polite live region. */
  liveText?: string
  className?: string
}

function DefaultAnnouncementIcon({ tone }: { tone: AnnouncementBarTone }) {
  const iconClass = 'size-4 shrink-0'
  switch (tone) {
    case 'warning':
      return <AlertTriangleIcon aria-hidden="true" className={iconClass} />
    case 'success':
      return <CheckCircleIcon aria-hidden="true" className={iconClass} />
    case 'info':
      return <InfoIcon aria-hidden="true" className={iconClass} />
    default:
      return <BellIcon aria-hidden="true" className={iconClass} />
  }
}

/**
 * Dismissible top announcement bar with a polite ARIA live region (`role="status"`).
 * Supports semantic tones, optional badge and CTA link, and zero-CLS layout.
 */
export function AnnouncementBar({
  message,
  badge,
  icon,
  href,
  actionLabel = 'Learn more',
  external = false,
  action,
  tone = 'primary',
  dismissible = true,
  open,
  defaultOpen = true,
  onOpenChange,
  onDismiss,
  label = 'Site announcement',
  dismissLabel = 'Dismiss announcement',
  liveText,
  className,
}: AnnouncementBarProps) {
  const [wasDismissed, setWasDismissed] = useState(false)
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const handleDismiss = () => {
    setIsOpen(false)
    setWasDismissed(true)
    onDismiss?.()
  }

  const resolvedLiveMessage = isOpen
    ? (liveText ?? (typeof message === 'string' ? message : ''))
    : wasDismissed
      ? 'Announcement dismissed.'
      : ''

  return (
    <>
      {isOpen ? (
        <div
          role="region"
          aria-label={label}
          className={cn(announcementBarVariants({ tone }), className)}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center sm:text-left">
            {icon === undefined ? <DefaultAnnouncementIcon tone={tone} /> : icon}

            {badge ? (
              <span
                className={cn(
                  'inline-flex shrink-0 items-center rounded-am-full px-2 py-0.5 text-xs font-semibold',
                  tone === 'primary'
                    ? 'bg-am-primary-fg/20 text-am-primary-fg'
                    : 'bg-am-surface text-am-foreground',
                )}
              >
                {badge}
              </span>
            ) : null}

            <span className="text-xs font-medium sm:text-sm">{message}</span>

            {href ? (
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer noopener' : undefined}
                className="inline-flex min-h-7 items-center gap-1 rounded-am-sm px-1.5 text-xs font-semibold underline underline-offset-4 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus sm:text-sm"
              >
                <span>{actionLabel}</span>
                {external ? (
                  <>
                    {' '}
                    <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
                    <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  </>
                ) : (
                  <ArrowRightIcon aria-hidden="true" className="size-3.5 shrink-0" />
                )}
              </a>
            ) : null}

            {action}
          </div>

          {dismissible ? (
            <button
              type="button"
              aria-label={dismissLabel}
              onClick={handleDismiss}
              className={cn(
                'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-am-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus',
                tone === 'primary'
                  ? 'text-am-primary-fg hover:bg-am-primary-fg/15'
                  : 'text-current hover:bg-am-surface/70',
              )}
            >
              <CloseIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {resolvedLiveMessage}
      </VisuallyHidden>
    </>
  )
}
