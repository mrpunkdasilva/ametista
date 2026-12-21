import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ArrowRightIcon, MinusIcon, TrendingDownIcon, TrendingUpIcon } from '../icon'

export type StatComparisonTrend = 'up' | 'down' | 'neutral'
export type StatComparisonSentiment = 'auto' | 'positive' | 'negative' | 'neutral'

const deltaBadgeVariants = cva(
  'inline-flex shrink-0 items-center gap-1 rounded-am-full px-2.5 py-0.5 text-xs font-semibold tabular-nums',
  {
    variants: {
      tone: {
        positive: 'bg-am-success-surface text-am-success',
        negative: 'bg-am-danger-surface text-am-danger',
        neutral: 'bg-am-surface-muted text-am-muted',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
)

const comparisonGridVariants = cva('grid gap-3', {
  variants: {
    layout: {
      split: 'grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center',
      stacked: 'grid-cols-1',
    },
  },
  defaultVariants: {
    layout: 'split',
  },
})

export interface StatComparisonProps extends VariantProps<typeof comparisonGridVariants> {
  /** Metric title displayed at the top of the card. */
  label: string
  /** Current or "after" formatted value. */
  currentValue: string | number
  /** Baseline or "before" formatted value. */
  previousValue: string | number
  /** Label for the current period or state. Defaults to `'Current'`. */
  currentLabel?: string
  /** Label for the previous period or baseline state. Defaults to `'Previous'`. */
  previousLabel?: string
  /** Change indicator text (e.g., `'+18.4%'` or `'-42 ms'`). */
  delta?: string
  /** Trend direction. When omitted, inferred from numeric `currentValue` and `previousValue`. */
  trend?: StatComparisonTrend
  /** Controls badge color semantics; `'auto'` maps `'up'` to positive and `'down'` to negative. */
  sentiment?: StatComparisonSentiment
  /** Optional supporting context or comparison timeframe. */
  description?: string
  /** Optional decorative icon rendered in the card header. */
  icon?: ReactNode
  className?: string
}

function inferTrend(
  currentValue: string | number,
  previousValue: string | number,
): StatComparisonTrend {
  if (typeof currentValue === 'number' && typeof previousValue === 'number') {
    if (currentValue > previousValue) return 'up'
    if (currentValue < previousValue) return 'down'
  }
  return 'neutral'
}

function resolveTone(
  trend: StatComparisonTrend,
  sentiment: StatComparisonSentiment,
): 'positive' | 'negative' | 'neutral' {
  if (sentiment !== 'auto') return sentiment
  if (trend === 'up') return 'positive'
  if (trend === 'down') return 'negative'
  return 'neutral'
}

function TrendDirectionIcon({ trend }: { trend: StatComparisonTrend }) {
  switch (trend) {
    case 'up':
      return <TrendingUpIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'down':
      return <TrendingDownIcon aria-hidden="true" className="size-3.5 shrink-0" />
    default:
      return <MinusIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

const trendSrPrefix: Record<StatComparisonTrend, string> = {
  up: 'Increased: ',
  down: 'Decreased: ',
  neutral: 'Unchanged: ',
}

/**
 * Before/after or period-over-period metric comparison card using semantic `<dl>` pairing.
 */
export function StatComparison({
  label,
  currentValue,
  previousValue,
  currentLabel = 'Current',
  previousLabel = 'Previous',
  delta,
  trend,
  sentiment = 'auto',
  description,
  icon,
  layout = 'split',
  className,
}: StatComparisonProps) {
  const labelId = useId()
  const resolvedTrend = trend ?? inferTrend(currentValue, previousValue)
  const tone = resolveTone(resolvedTrend, sentiment)

  return (
    <article
      aria-labelledby={labelId}
      className={cn(
        'flex flex-col justify-between gap-4 rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span
              aria-hidden="true"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-am-md bg-am-surface-muted text-am-primary"
            >
              {icon}
            </span>
          ) : null}
          <span id={labelId} className="text-sm font-medium leading-5 text-am-muted">
            {label}
          </span>
        </div>

        {delta ? (
          <span className={deltaBadgeVariants({ tone })}>
            <TrendDirectionIcon trend={resolvedTrend} />
            <span className="sr-only">{trendSrPrefix[resolvedTrend]}</span>
            <span>{delta}</span>
          </span>
        ) : null}
      </div>

      <dl className={cn('m-0', comparisonGridVariants({ layout }))}>
        <div className="flex flex-col gap-1 rounded-am-md bg-am-surface-muted px-3 py-2.5">
          <dt className="text-xs font-medium text-am-muted">{previousLabel}</dt>
          <dd className="m-0 text-lg font-semibold tabular-nums tracking-tight text-am-muted">
            {previousValue}
          </dd>
        </div>

        {layout === 'split' ? (
          <div
            aria-hidden="true"
            className="hidden items-center justify-center text-am-muted sm:flex"
          >
            <ArrowRightIcon className="size-4" />
          </div>
        ) : null}

        <div className="flex flex-col gap-1 rounded-am-md border border-am-border bg-am-surface px-3 py-2.5">
          <dt className="text-xs font-medium text-am-muted">{currentLabel}</dt>
          <dd className="m-0 text-2xl font-bold tabular-nums tracking-tight text-am-foreground">
            {currentValue}
          </dd>
        </div>
      </dl>

      {description ? <p className="m-0 text-xs leading-4 text-am-muted">{description}</p> : null}
    </article>
  )
}
