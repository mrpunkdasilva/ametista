import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from '../icon'
import { Skeleton } from '../skeleton/skeleton'

export type DataCardVariant = 'elevated' | 'outlined' | 'filled'
export type DataCardSize = 'sm' | 'md' | 'lg'
export type DataCardDeltaDirection = 'up' | 'down' | 'neutral'
export type DataCardDeltaSentiment = 'positive' | 'negative' | 'neutral'

export interface DataCardDelta {
  /** Formatted delta magnitude (e.g., `'+12.4%'`, `'-3.1%'`, or `42`). */
  value: string | number
  /** Trend direction indicated by icon and screen-reader prefix. */
  direction: DataCardDeltaDirection
  /** Semantic color intent; defaults to `'positive'` for up, `'negative'` for down, `'neutral'` for neutral. */
  sentiment?: DataCardDeltaSentiment
  /** Optional contextual comparison period (e.g., `'vs. last month'`). */
  label?: string
}

const dataCardVariants = cva(
  'flex flex-col justify-between rounded-am-lg text-am-foreground transition-colors',
  {
    variants: {
      variant: {
        elevated: 'border border-am-border bg-am-surface shadow-am-sm',
        outlined: 'border border-am-border bg-am-surface',
        filled: 'border border-transparent bg-am-surface-muted',
      },
      size: {
        sm: 'gap-2.5 p-3.5',
        md: 'gap-3 p-4 sm:p-5',
        lg: 'gap-4 p-5 sm:p-6',
      },
    },
    defaultVariants: {
      variant: 'elevated',
      size: 'md',
    },
  },
)

const valueTextVariants = cva('font-bold tracking-tight text-am-foreground tabular-nums', {
  variants: {
    size: {
      sm: 'text-xl leading-7',
      md: 'text-2xl leading-8 sm:text-3xl sm:leading-9',
      lg: 'text-3xl leading-9 sm:text-4xl sm:leading-10',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const deltaBadgeVariants = cva(
  'inline-flex items-center gap-1 rounded-am-full px-2 py-0.5 text-xs font-semibold tabular-nums',
  {
    variants: {
      sentiment: {
        positive: 'bg-am-success-surface text-am-success',
        negative: 'bg-am-danger-surface text-am-danger',
        neutral: 'bg-am-surface-muted text-am-muted',
      },
    },
    defaultVariants: {
      sentiment: 'neutral',
    },
  },
)

export interface DataCardProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof dataCardVariants> {
  /** Metric label or KPI title. */
  title: string
  /** Primary KPI value. */
  value: string | number
  /** Optional formatter applied when `value` is numeric. */
  formatValue?: (value: number) => string
  /** Optional delta / trend badge with direction and semantic sentiment. */
  delta?: DataCardDelta
  /** Supporting context rendered below the primary value. */
  description?: string
  /** Optional decorative icon rendered in the card header. */
  icon?: ReactNode
  /** Optional status badge rendered beside or instead of the icon. */
  badge?: ReactNode
  /** Optional footer slot for secondary breakdown or actions. */
  footer?: ReactNode
  /** Displays zero-CLS skeleton placeholders while preserving card layout dimensions. */
  loading?: boolean
  /** Accessible status text announced when `loading` is true. */
  loadingLabel?: string
  /** Semantic heading level for the card title. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Applies `content-visibility: auto` for long offscreen metric grids. */
  optimizeOffscreen?: boolean
}

function resolveSentiment(delta: DataCardDelta): DataCardDeltaSentiment {
  if (delta.sentiment) return delta.sentiment
  if (delta.direction === 'up') return 'positive'
  if (delta.direction === 'down') return 'negative'
  return 'neutral'
}

const directionScreenReaderText: Record<DataCardDeltaDirection, string> = {
  up: 'Increased by',
  down: 'Decreased by',
  neutral: 'No change of',
}

function DeltaIcon({ direction }: { direction: DataCardDeltaDirection }) {
  switch (direction) {
    case 'up':
      return <TrendingUpIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'down':
      return <TrendingDownIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'neutral':
      return <MinusIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

/**
 * KPI and metric summary card with tabular numbers, directional delta indicators,
 * and zero-CLS loading skeletons.
 */
export function DataCard({
  title,
  value,
  formatValue,
  delta,
  description,
  icon,
  badge,
  footer,
  loading = false,
  loadingLabel = 'Loading metric data',
  headingLevel = 'h3',
  variant = 'elevated',
  size = 'md',
  optimizeOffscreen = false,
  className,
  style,
  ...props
}: DataCardProps) {
  const titleId = useId()
  const Heading = headingLevel

  const displayValue = typeof value === 'number' && formatValue ? formatValue(value) : String(value)

  const deltaSentiment = delta ? resolveSentiment(delta) : 'neutral'

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      style={
        optimizeOffscreen
          ? { contentVisibility: 'auto', containIntrinsicSize: 'auto 160px', ...style }
          : style
      }
      className={cn(dataCardVariants({ variant, size }), className)}
      {...props}
    >
      <header className="flex items-start justify-between gap-3">
        <Heading id={titleId} className="m-0 text-sm font-medium text-am-muted">
          {title}
        </Heading>

        {badge || icon ? (
          <div className="flex shrink-0 items-center gap-2">
            {badge}
            {icon ? (
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-am-md bg-am-surface-muted text-am-primary"
              >
                {icon}
              </span>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="flex flex-col gap-2">
        {loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton height={size === 'lg' ? 40 : size === 'sm' ? 28 : 36} width="55%" />
            <Skeleton height={20} width="40%" />
            <VisuallyHidden role="status" aria-live="polite">
              {loadingLabel}
            </VisuallyHidden>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <p className={cn('m-0', valueTextVariants({ size }))}>{displayValue}</p>

              {delta ? (
                <span className={deltaBadgeVariants({ sentiment: deltaSentiment })}>
                  <DeltaIcon direction={delta.direction} />
                  <VisuallyHidden>{directionScreenReaderText[delta.direction]} </VisuallyHidden>
                  <span>{delta.value}</span>
                </span>
              ) : null}
            </div>

            {delta?.label || description ? (
              <p className="m-0 text-xs text-am-muted">
                {delta?.label ? <span>{delta.label}</span> : null}
                {delta?.label && description ? <span aria-hidden="true"> · </span> : null}
                {description ? <span>{description}</span> : null}
              </p>
            ) : null}
          </>
        )}
      </div>

      {footer ? (
        <footer className="border-t border-am-border pt-3 text-xs text-am-muted">{footer}</footer>
      ) : null}
    </article>
  )
}
