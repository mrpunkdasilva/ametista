import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { ClockIcon, TimerIcon } from '../icon'

export type ReadTimeBadgeMode = 'reading' | 'processing'

export interface ReadTimeEstimateInput {
  /** Direct duration in minutes. */
  minutes?: number
  /** Direct duration in seconds (takes precedence over `minutes` if provided). */
  seconds?: number
  /** Total word count used to derive reading time when explicit duration is omitted. */
  wordCount?: number
  /** Raw text content used to count words when `wordCount` and duration are omitted. */
  text?: string
  /** Average reading speed in words per minute. */
  wordsPerMinute?: number
}

export interface ReadTimeEstimate {
  /** Rounded total duration in whole seconds. */
  seconds: number
  /** Rounded duration in whole minutes (minimum 1 when `seconds > 0` and >= 30s). */
  minutes: number
}

/**
 * Estimates reading or processing duration in seconds and minutes from explicit
 * duration values, a word count, or raw text content.
 */
export function estimateReadTime({
  minutes,
  seconds,
  wordCount,
  text,
  wordsPerMinute = 200,
}: ReadTimeEstimateInput): ReadTimeEstimate {
  const safeWpm = wordsPerMinute > 0 ? wordsPerMinute : 200
  let totalSeconds = 0

  if (seconds !== undefined) {
    totalSeconds = Math.max(0, Math.round(seconds))
  } else if (minutes !== undefined) {
    totalSeconds = Math.max(0, Math.round(minutes * 60))
  } else {
    const resolvedWords =
      wordCount !== undefined
        ? Math.max(0, wordCount)
        : text && text.trim().length > 0
          ? text.trim().split(/\s+/).length
          : 0

    totalSeconds = resolvedWords > 0 ? Math.max(1, Math.ceil((resolvedWords / safeWpm) * 60)) : 0
  }

  const resolvedMinutes =
    totalSeconds === 0 ? 0 : totalSeconds < 60 ? 1 : Math.round(totalSeconds / 60)

  return {
    seconds: totalSeconds,
    minutes: resolvedMinutes,
  }
}

const readTimeBadgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-am-full font-semibold tabular-nums whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-am-surface-muted text-am-foreground',
        primary: 'bg-am-secondary text-am-secondary-fg',
        success: 'bg-am-success-surface text-am-success',
        warning: 'bg-am-warning-surface text-am-warning',
      },
      appearance: {
        soft: '',
        outline: 'border border-current bg-transparent',
        solid: '',
      },
      size: {
        sm: 'px-2.5 py-0.5 text-xs',
        md: 'px-3 py-1 text-xs',
      },
    },
    compoundVariants: [
      { tone: 'primary', appearance: 'solid', class: 'bg-am-primary text-am-primary-fg' },
      { tone: 'success', appearance: 'solid', class: 'bg-am-success text-white' },
    ],
    defaultVariants: {
      tone: 'neutral',
      appearance: 'soft',
      size: 'sm',
    },
  },
)

export interface ReadTimeBadgeProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    ReadTimeEstimateInput,
    VariantProps<typeof readTimeBadgeVariants> {
  /** Semantic context affecting the default icon and phrasing. */
  mode?: ReadTimeBadgeMode
  /** Displays exact seconds when total duration is under 1 minute. */
  showSeconds?: boolean
  /** Custom formatted badge text overriding automatic formatting. */
  label?: string
  /** Custom formatter receiving the computed `{ minutes, seconds }` estimate. */
  formatLabel?: (estimate: ReadTimeEstimate) => string
  /** Custom icon node, or `false` to omit the icon. */
  icon?: ReactNode | false
  /** Accessible full-sentence description announced to screen readers. */
  ariaLabel?: string
}

function defaultFormatLabel(
  estimate: ReadTimeEstimate,
  mode: ReadTimeBadgeMode,
  showSeconds: boolean,
): string {
  if (estimate.seconds === 0) {
    return mode === 'processing' ? 'Instant' : '< 1 min read'
  }

  if (estimate.seconds < 60) {
    if (showSeconds || mode === 'processing') {
      return mode === 'processing'
        ? `~${estimate.seconds}s processing`
        : `${estimate.seconds}s read`
    }
    return '< 1 min read'
  }

  return mode === 'processing'
    ? `~${estimate.minutes} min processing`
    : `${estimate.minutes} min read`
}

/**
 * Compact, zero-CLS badge displaying estimated reading or AI/task processing time
 * derived from explicit duration, word count, or raw text.
 */
export function ReadTimeBadge({
  minutes,
  seconds,
  wordCount,
  text,
  wordsPerMinute = 200,
  mode = 'reading',
  showSeconds = false,
  label,
  formatLabel,
  icon,
  ariaLabel,
  tone = 'neutral',
  appearance = 'soft',
  size = 'sm',
  className,
  ...props
}: ReadTimeBadgeProps) {
  const estimate = estimateReadTime({ minutes, seconds, wordCount, text, wordsPerMinute })
  const displayLabel =
    label ?? (formatLabel ? formatLabel(estimate) : defaultFormatLabel(estimate, mode, showSeconds))

  const resolvedIcon =
    icon === false
      ? null
      : (icon ??
        (mode === 'processing' ? (
          <TimerIcon aria-hidden="true" className="size-3.5 shrink-0" />
        ) : (
          <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
        )))

  return (
    <span className={cn(readTimeBadgeVariants({ tone, appearance, size }), className)} {...props}>
      {resolvedIcon}
      {ariaLabel ? (
        <>
          <VisuallyHidden>{ariaLabel}</VisuallyHidden>
          <span aria-hidden="true">{displayLabel}</span>
        </>
      ) : (
        <span>{displayLabel}</span>
      )}
    </span>
  )
}
