import { useId, useMemo } from 'react'
import { cn } from '../../lib/cn'
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from '../icon'

export type MetricSparklineTone = 'auto' | 'neutral' | 'positive' | 'negative' | 'primary'

export interface MetricSparklineProps {
  /** Numeric series rendered from left to right. */
  data: readonly number[]
  /** Accessible metric name describing the series. */
  label: string
  /** Visually hides the metric label while keeping it accessible on the SVG summary. */
  hideLabel?: boolean
  /** Optional formatted headline value displayed alongside the sparkline. */
  value?: string | number
  /** Optional delta badge text (e.g. `+12.4%`). */
  delta?: string
  /** Semantic color tone; `auto` derives positive/negative/neutral from first vs last point. */
  tone?: MetricSparklineTone
  /** Renders a subtle gradient fill beneath the sparkline path. */
  showArea?: boolean
  /** Highlights the final data point with a marker dot. */
  showLastPoint?: boolean
  /** Displays a directional icon next to the delta/trend so color is never the sole cue. */
  showTrendIcon?: boolean
  /** Formats numeric values inside the auto-generated accessible summary. */
  formatValue?: (value: number) => string
  /** Custom accessible summary overriding the auto-generated trend description. */
  summary?: string
  /** SVG width in CSS pixels (fixed to prevent layout shift). */
  width?: number
  /** SVG height in CSS pixels (fixed to prevent layout shift). */
  height?: number
  /** Stroke width of the sparkline path in SVG units. */
  strokeWidth?: number
  /** Additional class names for the root container. */
  className?: string
}

type TrendDirection = 'up' | 'down' | 'flat'
type ResolvedTone = Exclude<MetricSparklineTone, 'auto'>

const defaultFormatValue = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(2)

const toneTextClass: Record<ResolvedTone, string> = {
  positive: 'text-am-success',
  negative: 'text-am-danger',
  primary: 'text-am-primary',
  neutral: 'text-am-muted',
}

const toneStrokeVar: Record<ResolvedTone, string> = {
  positive: 'var(--am-color-success)',
  negative: 'var(--am-color-danger)',
  primary: 'var(--am-color-primary)',
  neutral: 'var(--am-color-muted)',
}

function getTrendDirection(data: readonly number[]): TrendDirection {
  if (data.length < 2) return 'flat'
  const first = data[0] ?? 0
  const last = data[data.length - 1] ?? 0
  if (last > first) return 'up'
  if (last < first) return 'down'
  return 'flat'
}

function resolveTone(tone: MetricSparklineTone, trend: TrendDirection): ResolvedTone {
  if (tone !== 'auto') return tone
  if (trend === 'up') return 'positive'
  if (trend === 'down') return 'negative'
  return 'neutral'
}

function TrendIcon({ direction, className }: { direction: TrendDirection; className?: string }) {
  switch (direction) {
    case 'up':
      return <TrendingUpIcon aria-hidden="true" className={className} />
    case 'down':
      return <TrendingDownIcon aria-hidden="true" className={className} />
    case 'flat':
      return <MinusIcon aria-hidden="true" className={className} />
  }
}

/**
 * Compact inline SVG trend sparkline with explicit dimensions (zero CLS),
 * directional trend icon, and an auto-generated accessible summary.
 */
export function MetricSparkline({
  data,
  label,
  hideLabel = false,
  value,
  delta,
  tone = 'auto',
  showArea = true,
  showLastPoint = true,
  showTrendIcon = true,
  formatValue = defaultFormatValue,
  summary,
  width = 96,
  height = 28,
  strokeWidth = 2,
  className,
}: MetricSparklineProps) {
  const gradientId = useId()
  const safeWidth = Math.max(32, width)
  const safeHeight = Math.max(16, height)

  const computed = useMemo(() => {
    const cleanData = data.filter((point) => Number.isFinite(point))
    const trend = getTrendDirection(cleanData)
    const resolvedTone = resolveTone(tone, trend)

    if (cleanData.length === 0) {
      return {
        trend,
        resolvedTone,
        linePath: '',
        areaPath: '',
        lastPoint: null as { x: number; y: number } | null,
        summaryText: `${label}: no data available`,
      }
    }

    const pad = Math.max(strokeWidth + 2, 4)
    const innerWidth = Math.max(1, safeWidth - pad * 2)
    const innerHeight = Math.max(1, safeHeight - pad * 2)
    const min = Math.min(...cleanData)
    const max = Math.max(...cleanData)
    const span = max - min

    if (cleanData.length === 1) {
      const midY = safeHeight / 2
      const singleX = safeWidth / 2
      return {
        trend,
        resolvedTone,
        linePath: `M ${pad} ${midY} L ${safeWidth - pad} ${midY}`,
        areaPath: '',
        lastPoint: { x: singleX, y: midY },
        summaryText: `${label}: single value ${formatValue(cleanData[0] ?? 0)}`,
      }
    }

    const points = cleanData.map((point, index) => {
      const x = pad + (index / (cleanData.length - 1)) * innerWidth
      const normalizedY = span === 0 ? 0.5 : (point - min) / span
      const y = pad + (1 - normalizedY) * innerHeight
      return {
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
      }
    })

    const linePath = points
      .map((pt, index) => `${index === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
      .join(' ')

    const firstPt = points[0]!
    const lastPt = points[points.length - 1]!
    const bottomY = safeHeight - pad / 2
    const areaPath = `${linePath} L ${lastPt.x} ${bottomY} L ${firstPt.x} ${bottomY} Z`

    const firstVal = cleanData[0] ?? 0
    const lastVal = cleanData[cleanData.length - 1] ?? 0
    const trendPhrase =
      trend === 'up' ? 'trending up' : trend === 'down' ? 'trending down' : 'steady'

    return {
      trend,
      resolvedTone,
      linePath,
      areaPath,
      lastPoint: lastPt,
      summaryText: `${label}: ${cleanData.length} data points, min ${formatValue(min)}, max ${formatValue(max)}, ${trendPhrase} from ${formatValue(firstVal)} to ${formatValue(lastVal)}`,
    }
  }, [data, formatValue, label, safeHeight, safeWidth, strokeWidth, tone])

  const resolvedSummary = summary ?? computed.summaryText
  const strokeColor = toneStrokeVar[computed.resolvedTone]

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      {!hideLabel || value !== undefined || delta !== undefined ? (
        <div className="flex min-w-0 flex-col">
          {!hideLabel ? (
            <span className="truncate text-xs font-medium text-am-muted">{label}</span>
          ) : null}
          {value !== undefined || delta !== undefined ? (
            <div className="flex items-baseline gap-2">
              {value !== undefined ? (
                <span className="text-sm font-semibold text-am-foreground tabular-nums">
                  {value}
                </span>
              ) : null}
              {delta !== undefined ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 text-xs font-medium tabular-nums',
                    toneTextClass[computed.resolvedTone],
                  )}
                >
                  {showTrendIcon ? (
                    <TrendIcon direction={computed.trend} className="size-3.5 shrink-0" />
                  ) : null}
                  <span>{delta}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <svg
        role="img"
        aria-label={resolvedSummary}
        width={safeWidth}
        height={safeHeight}
        viewBox={`0 0 ${safeWidth} ${safeHeight}`}
        fill="none"
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {data.length === 0 ? (
          <line
            x1={4}
            y1={safeHeight / 2}
            x2={safeWidth - 4}
            y2={safeHeight / 2}
            stroke="var(--am-color-border)"
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />
        ) : (
          <>
            {showArea && computed.areaPath ? (
              <path d={computed.areaPath} fill={`url(#${gradientId})`} />
            ) : null}
            <path
              d={computed.linePath}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {showLastPoint && computed.lastPoint ? (
              <circle
                cx={computed.lastPoint.x}
                cy={computed.lastPoint.y}
                r={Math.max(strokeWidth + 1, 3)}
                fill={strokeColor}
                stroke="var(--am-color-surface)"
                strokeWidth={1.5}
              />
            ) : null}
          </>
        )}
      </svg>
    </div>
  )
}
