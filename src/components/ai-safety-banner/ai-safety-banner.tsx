import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useState, type ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { AlertTriangleIcon, CloseIcon, InfoIcon, ShieldAlertIcon, ShieldCheckIcon } from '../icon'

export type AiSafetyBannerTone = 'info' | 'warning' | 'danger' | 'neutral'

const aiSafetyBannerVariants = cva(
  'flex w-full items-start justify-between gap-3 rounded-am-lg border px-3.5 py-3 text-sm transition-colors',
  {
    variants: {
      tone: {
        info: 'border-am-border bg-am-surface-selected text-am-surface-selected-fg',
        warning: 'border-am-warning/35 bg-am-warning-surface text-am-foreground',
        danger: 'border-am-danger/40 bg-am-danger-surface text-am-foreground',
        neutral: 'border-am-border bg-am-surface-muted text-am-foreground',
      },
    },
    defaultVariants: {
      tone: 'info',
    },
  },
)

const toneIconStyles: Record<AiSafetyBannerTone, string> = {
  info: 'text-am-primary',
  warning: 'text-am-warning',
  danger: 'text-am-danger',
  neutral: 'text-am-muted',
}

function DefaultSafetyIcon({ tone }: { tone: AiSafetyBannerTone }) {
  const iconClass = cn('mt-0.5 size-4 shrink-0', toneIconStyles[tone])

  switch (tone) {
    case 'warning':
      return <AlertTriangleIcon aria-hidden="true" className={iconClass} />
    case 'danger':
      return <ShieldAlertIcon aria-hidden="true" className={iconClass} />
    case 'neutral':
      return <ShieldCheckIcon aria-hidden="true" className={iconClass} />
    default:
      return <InfoIcon aria-hidden="true" className={iconClass} />
  }
}

export interface AiSafetyBannerProps extends VariantProps<typeof aiSafetyBannerVariants> {
  /** Short, human-readable heading explaining the verification or guardrail notice. */
  title?: string
  /** Supporting guidance explaining what the user should verify or expect. */
  description?: ReactNode
  /** Visual and semantic tone for the banner. */
  tone?: AiSafetyBannerTone
  /** Optional custom leading icon override. */
  icon?: ReactNode
  /** Optional trailing or inline action element (e.g. "Review sources" button or link). */
  action?: ReactNode
  /** Allows the user to dismiss the modeless banner. */
  dismissible?: boolean
  /** Controlled visibility state. */
  open?: boolean
  /** Initial uncontrolled visibility state. */
  defaultOpen?: boolean
  /** Callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void
  /** Callback fired when the dismiss button is clicked. */
  onDismiss?: () => void
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  /** Accessible region label when no title is provided. */
  label?: string
  className?: string
}

/**
 * Modeless AI guardrails and verification notice banner.
 * Communicates verification guidance inline without blocking the user with modal dialogs.
 */
export function AiSafetyBanner({
  title = 'AI-generated content may need verification',
  description,
  tone = 'info',
  icon,
  action,
  dismissible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  onDismiss,
  dismissLabel = 'Dismiss notice',
  label = 'AI verification notice',
  className,
}: AiSafetyBannerProps) {
  const titleId = useId()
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

  return (
    <>
      {isOpen ? (
        <div
          role={tone === 'danger' ? 'alert' : 'region'}
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : label}
          className={cn(aiSafetyBannerVariants({ tone }), className)}
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            {icon ?? <DefaultSafetyIcon tone={tone} />}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {title ? (
                <p id={titleId} className="m-0 text-xs font-semibold text-am-foreground">
                  {title}
                </p>
              ) : null}
              {description ? (
                <div className="text-xs leading-relaxed text-am-muted">{description}</div>
              ) : null}
              {action ? (
                <div className="mt-1 flex flex-wrap items-center gap-2">{action}</div>
              ) : null}
            </div>
          </div>

          {dismissible ? (
            <button
              type="button"
              aria-label={dismissLabel}
              onClick={handleDismiss}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface/70 hover:text-am-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
            >
              <CloseIcon aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {wasDismissed && !isOpen ? 'Notice dismissed.' : ''}
      </VisuallyHidden>
    </>
  )
}
