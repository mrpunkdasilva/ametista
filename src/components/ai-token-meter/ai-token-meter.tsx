import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, GaugeIcon } from '../icon'

export type AiTokenMeterStatus = 'normal' | 'warning' | 'critical'

const meterContainerVariants = cva(
  'flex w-full flex-col rounded-am-lg border bg-am-surface transition-colors',
  {
    variants: {
      status: {
        normal: 'border-am-border text-am-foreground',
        warning: 'border-am-warning/40 bg-am-warning-surface/45 text-am-foreground',
        critical: 'border-am-danger/45 bg-am-danger-surface/45 text-am-foreground',
      },
      compact: {
        true: 'gap-2 p-2.5',
        false: 'gap-2.5 p-3.5',
      },
    },
    defaultVariants: {
      status: 'normal',
      compact: false,
    },
  },
)

const barFillClasses: Record<AiTokenMeterStatus, string> = {
  normal: 'bg-am-primary',
  warning: 'bg-am-warning',
  critical: 'bg-am-danger',
}

const statusTextClasses: Record<AiTokenMeterStatus, string> = {
  normal: 'text-am-muted',
  warning: 'text-am-warning',
  critical: 'text-am-danger',
}

export interface AiTokenMeterProps extends Omit<
  VariantProps<typeof meterContainerVariants>,
  'status'
> {
  /** Current usage amount in any abstract unit (never displayed as raw token counts). */
  used: number
  /** Maximum capacity in the same unit as `used`. */
  limit: number
  /** Human-friendly label describing the measured capacity. */
  label?: string
  /** Optional custom human-friendly summary replacing the default guidance text. */
  summary?: string
  /** Optional renewal or reset timing hint (e.g. "Resets in 4 days"). */
  resetLabel?: string
  /** Percentage threshold (0-100) where the warning state starts. */
  warningThreshold?: number
  /** Percentage threshold (0-100) where the critical state starts. */
  criticalThreshold?: number
  /** Shows the rounded usage percentage next to the label. */
  showPercentage?: boolean
  /** Optional action element (e.g. "Start new thread" or "Upgrade plan"). */
  action?: ReactNode
  className?: string
}

export function resolveMeterStatus(
  percentage: number,
  warningThreshold = 75,
  criticalThreshold = 90,
): AiTokenMeterStatus {
  if (percentage >= criticalThreshold) return 'critical'
  if (percentage >= warningThreshold) return 'warning'
  return 'normal'
}

function getDefaultSummary(status: AiTokenMeterStatus, percentage: number): string {
  if (percentage >= 100) {
    return 'Limit reached. Start a fresh conversation or free up space.'
  }
  switch (status) {
    case 'critical':
      return 'Nearly full. Consider starting a new conversation soon.'
    case 'warning':
      return 'Getting close to your current capacity.'
    default:
      return 'Plenty of room available.'
  }
}

function MeterStatusIcon({ status, compact }: { status: AiTokenMeterStatus; compact: boolean }) {
  const sizeClass = compact ? 'size-3.5' : 'size-4'
  switch (status) {
    case 'critical':
      return (
        <AlertCircleIcon aria-hidden="true" className={cn(sizeClass, 'shrink-0 text-am-danger')} />
      )
    case 'warning':
      return (
        <AlertTriangleIcon
          aria-hidden="true"
          className={cn(sizeClass, 'shrink-0 text-am-warning')}
        />
      )
    default:
      return compact ? (
        <GaugeIcon aria-hidden="true" className={cn(sizeClass, 'shrink-0 text-am-primary')} />
      ) : (
        <CheckCircleIcon aria-hidden="true" className={cn(sizeClass, 'shrink-0 text-am-success')} />
      )
  }
}

/**
 * Human-friendly AI usage and conversation capacity meter.
 * Translates internal quota/context metrics into clear intent-oriented guidance
 * without exposing raw token jargon.
 */
export function AiTokenMeter({
  used,
  limit,
  label = 'Conversation capacity',
  summary,
  resetLabel,
  warningThreshold = 75,
  criticalThreshold = 90,
  showPercentage = true,
  action,
  compact = false,
  className,
}: AiTokenMeterProps) {
  const labelId = useId()
  const safeLimit = limit > 0 ? limit : 1
  const clampedUsed = Math.max(0, Math.min(safeLimit, used))
  const rawPercentage = limit > 0 ? (clampedUsed / safeLimit) * 100 : 100
  const roundedPercentage = Math.round(rawPercentage)
  const status = resolveMeterStatus(rawPercentage, warningThreshold, criticalThreshold)
  const resolvedSummary = summary ?? getDefaultSummary(status, roundedPercentage)

  return (
    <div className={cn(meterContainerVariants({ status, compact }), className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span id={labelId} className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <MeterStatusIcon status={status} compact={Boolean(compact)} />
          <span>{label}</span>
        </span>

        <div className="flex items-center gap-2">
          {showPercentage ? (
            <span className="text-xs font-semibold text-am-foreground tabular-nums">
              {roundedPercentage}% used
            </span>
          ) : null}
          {resetLabel ? <span className="text-xs text-am-muted">{resetLabel}</span> : null}
        </div>
      </div>

      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedPercentage}
        aria-valuetext={`${roundedPercentage}% used. ${resolvedSummary}`}
        className="h-2 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
      >
        <div
          className={cn(
            'h-full w-full origin-left rounded-am-full transition-transform duration-300',
            barFillClasses[status],
          )}
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, rawPercentage / 100))})` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cn('m-0 text-xs font-medium', statusTextClasses[status])}>
          {resolvedSummary}
        </p>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  )
}
