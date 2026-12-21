import { forwardRef, useId, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type GaugeMeterVariant = 'semicircle' | 'linear'
export type GaugeMeterSize = 'sm' | 'md' | 'lg'
export type GaugeMeterTone = 'primary' | 'success' | 'warning' | 'danger' | 'auto'

export interface GaugeMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current numeric value rendered by the gauge. */
  value: number
  /** Accessible label describing what the gauge measures. */
  label: string
  /** Minimum scale value. Defaults to `0`. */
  min?: number
  /** Maximum scale value. Defaults to `100`. */
  max?: number
  /** Visual geometry of the gauge. Defaults to `'semicircle'`. */
  variant?: GaugeMeterVariant
  /** Component size preset with fixed SVG dimensions to prevent layout shift. */
  size?: GaugeMeterSize
  /** Semantic color tone or `'auto'` threshold mapping. Defaults to `'primary'`. */
  tone?: GaugeMeterTone
  /** Whether to render the formatted numeric readout. Defaults to `true`. */
  showValue?: boolean
  /** Whether to render min and max scale bounds below the gauge. Defaults to `false`. */
  showBounds?: boolean
  /** Optional unit label appended to the default numeric readout (e.g. `'%'`, `'ms'`). */
  unit?: string
  /** Explicit human-readable value text for display and `aria-valuetext`. */
  valueText?: string
  /** Custom value formatter receiving the clamped value and percentage (0-100). */
  formatValue?: (value: number, percentage: number) => string
  /** Supporting description linked via `aria-describedby`. */
  description?: string
  /** Visually hides the label while keeping it accessible to assistive technology. */
  hideLabel?: boolean
}

const semicircleSizes: Record<
  GaugeMeterSize,
  { width: number; height: number; strokeWidth: number; valueClass: string }
> = {
  sm: { width: 128, height: 74, strokeWidth: 10, valueClass: 'text-base font-bold' },
  md: { width: 176, height: 100, strokeWidth: 12, valueClass: 'text-xl font-bold' },
  lg: { width: 232, height: 130, strokeWidth: 14, valueClass: 'text-2xl font-bold' },
}

const linearHeights: Record<GaugeMeterSize, number> = {
  sm: 8,
  md: 12,
  lg: 16,
}

const toneTokens: Record<Exclude<GaugeMeterTone, 'auto'>, { stroke: string; text: string }> = {
  primary: { stroke: 'var(--am-color-primary)', text: 'text-am-primary' },
  success: { stroke: 'var(--am-color-success)', text: 'text-am-success' },
  warning: { stroke: 'var(--am-color-warning)', text: 'text-am-warning' },
  danger: { stroke: 'var(--am-color-danger)', text: 'text-am-danger' },
}

function resolveTone(tone: GaugeMeterTone, percentage: number): Exclude<GaugeMeterTone, 'auto'> {
  if (tone !== 'auto') return tone
  if (percentage >= 75) return 'success'
  if (percentage >= 40) return 'warning'
  return 'danger'
}

/**
 * Accessible SVG semicircular or linear gauge implementing WAI-ARIA `meter` semantics.
 * Uses explicit SVG dimensions to guarantee zero Cumulative Layout Shift (CLS).
 */
export const GaugeMeter = forwardRef<HTMLDivElement, GaugeMeterProps>(function GaugeMeter(
  {
    value,
    label,
    min = 0,
    max = 100,
    variant = 'semicircle',
    size = 'md',
    tone = 'primary',
    showValue = true,
    showBounds = false,
    unit,
    valueText,
    formatValue,
    description,
    hideLabel = false,
    className,
    ...props
  },
  ref,
) {
  const labelId = useId()
  const descriptionId = useId()

  const safeMax = max > min ? max : min + 100
  const clampedValue = Math.min(safeMax, Math.max(min, value))
  const ratio = (clampedValue - min) / (safeMax - min)
  const percentage = ratio * 100

  const resolvedTone = resolveTone(tone, percentage)
  const activeTokens = toneTokens[resolvedTone]

  const defaultFormatted =
    unit !== undefined
      ? `${Math.round(clampedValue * 100) / 100}${unit}`
      : min === 0 && safeMax === 100
        ? `${Math.round(percentage)}%`
        : `${Math.round(clampedValue * 100) / 100}`

  const resolvedValueText =
    valueText ?? (formatValue ? formatValue(clampedValue, percentage) : defaultFormatted)

  const describedBy =
    [props['aria-describedby'], description ? descriptionId : null].filter(Boolean).join(' ') ||
    undefined

  if (variant === 'linear') {
    const barHeight = linearHeights[size]
    const radius = barHeight / 2

    return (
      <div
        ref={ref}
        role="meter"
        aria-valuemin={min}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        aria-valuetext={resolvedValueText}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className={cn('flex w-full flex-col gap-1.5', className)}
        {...props}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span
            id={labelId}
            className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
          >
            {label}
          </span>
          {showValue ? (
            <span className={cn('tabular-nums text-sm font-semibold', activeTokens.text)}>
              {resolvedValueText}
            </span>
          ) : null}
        </div>

        <svg
          aria-hidden="true"
          focusable="false"
          width="100%"
          height={barHeight}
          className="block w-full overflow-hidden rounded-am-full"
        >
          <rect
            x={0}
            y={0}
            width="100%"
            height={barHeight}
            rx={radius}
            ry={radius}
            fill="var(--am-color-surface-muted)"
            stroke="var(--am-color-border)"
            strokeWidth={1}
          />
          {ratio > 0 ? (
            <rect
              x={0}
              y={0}
              width={`${percentage}%`}
              height={barHeight}
              rx={radius}
              ry={radius}
              fill={activeTokens.stroke}
              className="transition-[width] duration-300 ease-out motion-reduce:transition-none"
            />
          ) : null}
        </svg>

        {showBounds ? (
          <div className="flex items-center justify-between text-xs tabular-nums text-am-muted">
            <span>{min}</span>
            <span>{safeMax}</span>
          </div>
        ) : null}

        {description ? (
          <p id={descriptionId} className="text-xs text-am-muted">
            {description}
          </p>
        ) : null}
      </div>
    )
  }

  const { width, height, strokeWidth, valueClass } = semicircleSizes[size]
  const cx = width / 2
  const cy = height - strokeWidth / 2 - 4
  const radius = Math.min(cx - strokeWidth / 2 - 2, cy - strokeWidth / 2 - 2)
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`
  const arcLength = Math.PI * radius
  const dashOffset = arcLength * (1 - ratio)

  return (
    <div
      ref={ref}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={safeMax}
      aria-valuenow={clampedValue}
      aria-valuetext={resolvedValueText}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      className={cn('inline-flex flex-col items-center gap-1.5 text-center', className)}
      {...props}
    >
      <div className="relative inline-flex items-end justify-center" style={{ width, height }}>
        <svg
          aria-hidden="true"
          focusable="false"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block shrink-0"
        >
          <path
            d={arcPath}
            fill="none"
            stroke="var(--am-color-border)"
            strokeOpacity={0.55}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {ratio > 0 ? (
            <path
              d={arcPath}
              fill="none"
              stroke={activeTokens.stroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
            />
          ) : null}
        </svg>

        {showValue ? (
          <span
            className={cn(
              'pointer-events-none absolute bottom-1 leading-none tabular-nums',
              valueClass,
              activeTokens.text,
            )}
          >
            {resolvedValueText}
          </span>
        ) : null}
      </div>

      {showBounds ? (
        <div
          className="flex w-full items-center justify-between px-1 text-xs tabular-nums text-am-muted"
          style={{ maxWidth: width }}
        >
          <span>{min}</span>
          <span>{safeMax}</span>
        </div>
      ) : null}

      <span
        id={labelId}
        className={hideLabel ? 'sr-only' : 'text-sm font-medium text-am-foreground'}
      >
        {label}
      </span>

      {description ? (
        <p id={descriptionId} className="max-w-xs text-xs text-am-muted">
          {description}
        </p>
      ) : null}
    </div>
  )
})
