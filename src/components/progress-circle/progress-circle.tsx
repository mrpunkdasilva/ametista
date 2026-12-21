import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { useId } from 'react'
import { cn } from '../../lib/cn'

const circleFrameVariants = cva('relative inline-flex shrink-0 items-center justify-center', {
  variants: {
    size: {
      sm: 'size-9',
      md: 'size-14',
      lg: 'size-20',
      xl: 'size-28',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const indicatorToneVariants = cva(
  'transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none',
  {
    variants: {
      tone: {
        primary: 'text-am-primary',
        success: 'text-am-success',
        warning: 'text-am-warning',
        danger: 'text-am-danger',
      },
    },
    defaultVariants: {
      tone: 'primary',
    },
  },
)

const valueTextSizes = {
  sm: 'text-[10px] font-semibold',
  md: 'text-xs font-semibold',
  lg: 'text-base font-bold',
  xl: 'text-xl font-bold',
} as const

const sizePixels = {
  sm: 36,
  md: 56,
  lg: 80,
  xl: 112,
} as const

export interface ProgressCircleProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof circleFrameVariants>,
    VariantProps<typeof indicatorToneVariants> {
  /** Accessible label describing the task or metric being tracked. */
  label: string
  /** Current progress value (ignored when `indeterminate` is `true`). */
  value?: number
  /** Minimum value of the progress range. */
  min?: number
  /** Maximum value of the progress range. */
  max?: number
  /** Displays the rounded percentage or `valueText` centered inside the ring. */
  showValue?: boolean
  /** Displays the visible `label` beneath the circular indicator. */
  showLabel?: boolean
  /** Custom formatted value text displayed inside the ring and exposed to assistive tech. */
  valueText?: string
  /** Renders a continuous indeterminate spinner without a determinate `aria-valuenow`. */
  indeterminate?: boolean
  /** Ring stroke thickness in 100x100 SVG viewBox units. */
  strokeWidth?: number
}

/**
 * Accessible SVG circular progress indicator with explicit dimensions for zero CLS,
 * reduced-motion support, and full WAI-ARIA `progressbar` semantics.
 */
export function ProgressCircle({
  label,
  value = 0,
  min = 0,
  max = 100,
  showValue = true,
  showLabel = false,
  valueText,
  indeterminate = false,
  size = 'md',
  tone = 'primary',
  strokeWidth = 8,
  className,
  ...props
}: ProgressCircleProps) {
  const labelId = useId()
  const resolvedSize = size ?? 'md'
  const dimension = sizePixels[resolvedSize]

  const clampedStroke = Math.min(20, Math.max(2, strokeWidth))
  const radius = 50 - clampedStroke / 2
  const circumference = 2 * Math.PI * radius

  const safeRange = max - min
  const clampedValue = Math.min(max, Math.max(min, value))
  const percentage = safeRange > 0 ? ((clampedValue - min) / safeRange) * 100 : 0
  const roundedPercentage = Math.round(percentage)

  const dashOffset = indeterminate ? circumference * 0.72 : circumference * (1 - percentage / 100)

  const resolvedDisplayValue = valueText ?? `${roundedPercentage}%`

  return (
    <div className={cn('inline-flex flex-col items-center gap-1.5', className)} {...props}>
      <div
        role="progressbar"
        aria-label={showLabel ? undefined : label}
        aria-labelledby={showLabel ? labelId : undefined}
        aria-valuemin={indeterminate ? undefined : min}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : clampedValue}
        aria-valuetext={indeterminate ? (valueText ?? 'Loading') : resolvedDisplayValue}
        className={circleFrameVariants({ size: resolvedSize })}
      >
        <svg
          width={dimension}
          height={dimension}
          viewBox="0 0 100 100"
          aria-hidden="true"
          focusable="false"
          className={cn('size-full -rotate-90', indeterminate && 'motion-safe:animate-spin')}
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={clampedStroke}
            className="text-am-surface-muted"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={clampedStroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={indicatorToneVariants({ tone })}
          />
        </svg>

        {showValue && !indeterminate ? (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 flex items-center justify-center text-am-foreground tabular-nums select-none',
              valueTextSizes[resolvedSize],
            )}
          >
            {resolvedDisplayValue}
          </span>
        ) : null}
      </div>

      {showLabel ? (
        <span id={labelId} className="text-xs font-medium text-am-muted">
          {label}
        </span>
      ) : null}
    </div>
  )
}
