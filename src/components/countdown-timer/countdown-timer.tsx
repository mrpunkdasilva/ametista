import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, useState } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Time, VisuallyHidden } from '../../primitives'
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  TimerIcon,
} from '../icon'

export type CountdownTimerVariant = 'default' | 'compact' | 'card'
export type CountdownTimerTone = 'neutral' | 'primary' | 'warning' | 'danger'
export type CountdownTimerSize = 'sm' | 'md' | 'lg'

export interface CountdownSegments {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const countdownContainerVariants = cva(
  'inline-flex flex-col gap-2 text-am-foreground transition-colors',
  {
    variants: {
      variant: {
        default: 'rounded-am-md border border-am-border bg-am-surface px-3.5 py-2.5 shadow-am-sm',
        compact: 'inline-flex flex-row flex-wrap items-center gap-2',
        card: 'w-full rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm',
      },
      tone: {
        neutral: '',
        primary: 'border-am-surface-selected-border bg-am-surface-selected',
        warning: 'border-am-warning/40 bg-am-warning-surface',
        danger: 'border-am-danger/40 bg-am-danger-surface',
      },
    },
    compoundVariants: [
      {
        variant: 'compact',
        tone: 'warning',
        class: 'rounded-am-md px-2.5 py-1 text-am-warning',
      },
      {
        variant: 'compact',
        tone: 'danger',
        class: 'rounded-am-md px-2.5 py-1 text-am-danger',
      },
    ],
    defaultVariants: {
      variant: 'default',
      tone: 'neutral',
    },
  },
)

const digitTextVariants = cva('font-am-mono font-semibold tracking-tight tabular-nums', {
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-lg',
      lg: 'text-2xl',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

export interface CountdownTimerProps extends VariantProps<typeof countdownContainerVariants> {
  /** Target date, timestamp, or ISO string to count down to. */
  targetDate?: Date | string | number
  /** Fixed countdown duration in seconds (used when `targetDate` is omitted). */
  durationSeconds?: number
  /** Visible and accessible label describing what is being timed. */
  label?: string
  /** Visually hides the label while keeping it accessible to screen readers. */
  hideLabel?: boolean
  /** Size scale for the countdown digits. */
  size?: CountdownTimerSize
  /** Whether to show the days segment; defaults to showing days automatically when >= 1 day remains. */
  showDays?: boolean
  /** Threshold in seconds below which the timer enters the urgent visual state. */
  urgentThresholdSeconds?: number
  /** Remaining-second milestones that trigger polite screen-reader announcements. */
  milestones?: readonly number[]
  /** Custom formatter for polite milestone announcements. */
  formatAnnouncement?: (remainingSeconds: number) => string
  /** Status text displayed and announced when the countdown reaches zero. */
  completionMessage?: string
  /** Status text displayed when the timer is within `urgentThresholdSeconds`. */
  urgentMessage?: string
  /** Status text displayed when the timer is paused. */
  pausedMessage?: string
  /** Renders pause/resume and reset controls (intended for duration-based timers). */
  showControls?: boolean
  /** Controlled paused state. */
  paused?: boolean
  /** Initial uncontrolled paused state. */
  defaultPaused?: boolean
  /** Callback fired when pause state changes. */
  onPauseChange?: (paused: boolean) => void
  /** Callback fired each second with the remaining seconds. */
  onTick?: (remainingSeconds: number) => void
  /** Callback fired once when the countdown reaches zero. */
  onComplete?: () => void
  /** Accessible label for the pause button. */
  pauseLabel?: string
  /** Accessible label for the resume button. */
  resumeLabel?: string
  /** Accessible label for the reset button. */
  resetLabel?: string
  className?: string
}

const DEFAULT_MILESTONES = [3600, 1800, 900, 300, 60, 30, 10, 0] as const

function resolveTargetTimestamp(targetDate?: Date | string | number): number | null {
  if (targetDate === undefined) return null
  if (targetDate instanceof Date) return targetDate.getTime()
  if (typeof targetDate === 'number') return targetDate
  const parsed = Date.parse(targetDate)
  return Number.isNaN(parsed) ? null : parsed
}

function computeInitialSeconds(
  targetDate?: Date | string | number,
  durationSeconds?: number,
): number {
  const targetMs = resolveTargetTimestamp(targetDate)
  if (targetMs !== null) {
    return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000))
  }
  return Math.max(0, Math.floor(durationSeconds ?? 0))
}

/** Splits total remaining seconds into days, hours, minutes, and seconds. */
export function getCountdownSegments(totalSeconds: number): CountdownSegments {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(clamped / 86400)
  const hours = Math.floor((clamped % 86400) / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  return { days, hours, minutes, seconds }
}

/** Formats remaining seconds as an ISO 8601 duration string for `<time dateTime>`. */
export function formatIsoDuration(totalSeconds: number): string {
  const { days, hours, minutes, seconds } = getCountdownSegments(totalSeconds)
  const dayPart = days > 0 ? `${days}D` : ''
  return `P${dayPart}T${hours}H${minutes}M${seconds}S`
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

function defaultFormatMilestone(remainingSeconds: number, completionMessage: string): string {
  if (remainingSeconds <= 0) return completionMessage
  const { days, hours, minutes, seconds } = getCountdownSegments(remainingSeconds)
  const parts: string[] = []
  if (days > 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`)
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`)
  if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`)
  if (seconds > 0 || parts.length === 0) {
    parts.push(`${seconds} ${seconds === 1 ? 'second' : 'seconds'}`)
  }
  return `${parts.join(', ')} remaining.`
}

/**
 * Accessible countdown timer with tabular digits (zero-CLS), semantic `<time>` output,
 * non-color state indicators, and polite milestone screen-reader announcements.
 */
export function CountdownTimer({
  targetDate,
  durationSeconds,
  label = 'Time remaining',
  hideLabel = false,
  variant = 'default',
  tone,
  size = 'md',
  showDays,
  urgentThresholdSeconds = 60,
  milestones = DEFAULT_MILESTONES,
  formatAnnouncement,
  completionMessage = 'Time expired',
  urgentMessage = 'Almost done',
  pausedMessage = 'Paused',
  showControls = false,
  paused: controlledPaused,
  defaultPaused = false,
  onPauseChange,
  onTick,
  onComplete,
  pauseLabel = 'Pause timer',
  resumeLabel = 'Resume timer',
  resetLabel = 'Reset timer',
  className,
}: CountdownTimerProps) {
  const labelId = useId()
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeInitialSeconds(targetDate, durationSeconds),
  )
  const [isPaused, setIsPaused] = useControllableState<boolean>({
    value: controlledPaused,
    defaultValue: defaultPaused,
    onChange: onPauseChange,
  })
  const [announcement, setAnnouncement] = useState('')

  const prevSecondsRef = useRef(remainingSeconds)
  const announcedMilestonesRef = useRef<Set<number>>(new Set())
  const completedRef = useRef(remainingSeconds === 0)

  const onTickRef = useRef(onTick)
  const onCompleteRef = useRef(onComplete)
  onTickRef.current = onTick
  onCompleteRef.current = onComplete

  const targetMs = resolveTargetTimestamp(targetDate)

  useEffect(() => {
    const initial = computeInitialSeconds(targetDate, durationSeconds)
    setRemainingSeconds(initial)
    prevSecondsRef.current = initial
    announcedMilestonesRef.current.clear()
    completedRef.current = initial === 0
    setAnnouncement('')
  }, [targetDate, durationSeconds])

  useEffect(() => {
    if (isPaused || remainingSeconds <= 0) return

    const timerId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 0) return 0
        if (targetMs !== null) {
          return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000))
        }
        return Math.max(0, prev - 1)
      })
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [isPaused, remainingSeconds, targetMs])

  useEffect(() => {
    const prev = prevSecondsRef.current
    if (prev === remainingSeconds) return
    prevSecondsRef.current = remainingSeconds

    onTickRef.current?.(remainingSeconds)

    const crossed = milestones
      .filter((m) => !announcedMilestonesRef.current.has(m) && prev > m && remainingSeconds <= m)
      .sort((a, b) => a - b)

    if (crossed.length > 0) {
      const activeMilestone = crossed[0]
      crossed.forEach((m) => announcedMilestonesRef.current.add(m))
      const text = formatAnnouncement
        ? formatAnnouncement(activeMilestone)
        : defaultFormatMilestone(activeMilestone, completionMessage)
      setAnnouncement(text)
    }

    if (remainingSeconds === 0 && !completedRef.current) {
      completedRef.current = true
      onCompleteRef.current?.()
    }
  }, [remainingSeconds, milestones, formatAnnouncement, completionMessage])

  const handleTogglePause = () => {
    const next = !isPaused
    setIsPaused(next)
    setAnnouncement(next ? 'Timer paused.' : 'Timer resumed.')
  }

  const handleReset = () => {
    const initial = computeInitialSeconds(targetDate, durationSeconds)
    announcedMilestonesRef.current.clear()
    completedRef.current = initial === 0
    prevSecondsRef.current = initial
    setRemainingSeconds(initial)
    setIsPaused(false)
    setAnnouncement('Timer reset.')
  }

  const segments = getCountdownSegments(remainingSeconds)
  const displayDays = showDays ?? segments.days > 0
  const isCompleted = remainingSeconds === 0
  const isUrgent = !isCompleted && remainingSeconds <= urgentThresholdSeconds

  const resolvedTone: CountdownTimerTone =
    tone ?? (isCompleted ? 'danger' : isUrgent ? 'warning' : 'neutral')

  const statusText = isCompleted
    ? completionMessage
    : isPaused
      ? pausedMessage
      : isUrgent
        ? urgentMessage
        : null

  const segmentList = [
    ...(displayDays ? [{ key: 'days', value: String(segments.days), unit: 'd' }] : []),
    { key: 'hours', value: padTwo(segments.hours), unit: 'h' },
    { key: 'minutes', value: padTwo(segments.minutes), unit: 'm' },
    { key: 'seconds', value: padTwo(segments.seconds), unit: 's' },
  ]

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn(countdownContainerVariants({ variant, tone: resolvedTone }), className)}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-2',
          variant === 'compact' && 'contents',
        )}
      >
        <div className="flex items-center gap-1.5">
          {isCompleted ? (
            <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0 text-am-danger" />
          ) : isUrgent ? (
            <AlertTriangleIcon aria-hidden="true" className="size-4 shrink-0 text-am-warning" />
          ) : (
            <TimerIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
          )}
          <span
            id={labelId}
            className={cn('text-xs font-medium text-am-muted', hideLabel && 'sr-only')}
          >
            {label}
          </span>
        </div>

        {statusText ? (
          <span
            className={cn(
              'inline-flex items-center rounded-am-full px-2 py-0.5 text-xs font-semibold',
              isCompleted
                ? 'bg-am-danger-surface text-am-danger'
                : isUrgent
                  ? 'bg-am-warning-surface text-am-warning'
                  : 'bg-am-surface-muted text-am-muted',
            )}
          >
            {statusText}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Time
          dateTime={formatIsoDuration(remainingSeconds)}
          className={cn(
            'inline-flex items-baseline gap-1',
            digitTextVariants({ size }),
            isCompleted && 'text-am-danger',
            isUrgent && !isCompleted && 'text-am-warning',
          )}
        >
          {segmentList.map((segment, index) => (
            <span key={segment.key} className="inline-flex items-baseline">
              {index > 0 ? (
                <span aria-hidden="true" className="mx-0.5 text-am-muted">
                  :
                </span>
              ) : null}
              <span className="inline-block min-w-[2ch] text-right">{segment.value}</span>
              <span className="ml-0.5 text-xs font-medium text-am-muted">{segment.unit}</span>
            </span>
          ))}
        </Time>

        {showControls && targetMs === null ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isCompleted}
              aria-label={isPaused ? resumeLabel : pauseLabel}
              aria-pressed={isPaused}
              onClick={handleTogglePause}
              className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface px-2.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPaused ? (
                <PlayIcon aria-hidden="true" className="size-4" />
              ) : (
                <PauseIcon aria-hidden="true" className="size-4" />
              )}
            </button>
            <button
              type="button"
              aria-label={resetLabel}
              onClick={handleReset}
              className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md border border-am-border bg-am-surface px-2.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <RotateCcwIcon aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </div>
  )
}
