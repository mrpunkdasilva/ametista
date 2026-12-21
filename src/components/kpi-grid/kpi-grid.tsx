import { cva, type VariantProps } from 'class-variance-authority'
import { Children, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { ResponsiveValue } from '../../lib/responsive'
import { VisuallyHidden } from '../../primitives'
import { ArrowRightIcon, MinusIcon, TrendingDownIcon, TrendingUpIcon } from '../icon'
import { Skeleton } from '../skeleton/skeleton'

export type KpiDeltaTone = 'positive' | 'negative' | 'neutral'
export type KpiGridColumns = 1 | 2 | 3 | 4

export interface KpiItem {
  /** Optional stable identifier for React list rendering. */
  id?: string
  /** Metric title displayed at the top of the card. */
  label: string
  /** Primary formatted KPI value (supports strings, numbers, or custom nodes). */
  value: ReactNode
  /** Optional period-over-period change string (e.g., "+12.4%", "-2.1%"). */
  delta?: string
  /** Semantic tone for the delta indicator. */
  deltaTone?: KpiDeltaTone
  /** Context label next to the delta (e.g., "vs. last month"). */
  deltaLabel?: string
  /** Optional supporting summary beneath the value. */
  description?: string
  /** Optional decorative icon shown in the card header. */
  icon?: ReactNode
  /** Optional status badge rendered alongside the delta or header. */
  badge?: ReactNode
  /** Optional destination URL for drilling down into the metric. */
  href?: string
  /** Accessible label for the drill-down link (defaults to "View details for <label>"). */
  linkLabel?: string
  /** Optional custom trailing footer action. */
  action?: ReactNode
}

const kpiCardVariants = cva(
  'flex h-full flex-col justify-between rounded-am-lg border border-am-border bg-am-surface text-am-foreground shadow-am-sm transition-colors',
  {
    variants: {
      density: {
        comfortable: 'gap-3 p-4 sm:p-5',
        compact: 'gap-2 p-3.5',
      },
    },
    defaultVariants: {
      density: 'comfortable',
    },
  },
)

const deltaBadgeVariants = cva(
  'inline-flex items-center gap-1 rounded-am-full px-2 py-0.5 text-xs font-semibold tabular-nums',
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

const mobileCols: Record<KpiGridColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
}

const tabletCols: Record<KpiGridColumns, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
}

const desktopCols: Record<KpiGridColumns, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

function resolveGridColumnClasses(columns: ResponsiveValue<KpiGridColumns>): string {
  if (typeof columns !== 'object' || columns === null) {
    return mobileCols[columns]
  }
  return cn(
    columns.mobile !== undefined && mobileCols[columns.mobile],
    columns.tablet !== undefined && tabletCols[columns.tablet],
    columns.desktop !== undefined && desktopCols[columns.desktop],
  )
}

const deltaScreenReaderPrefix: Record<KpiDeltaTone, string> = {
  positive: 'Increase:',
  negative: 'Decrease:',
  neutral: 'No change:',
}

function DeltaIcon({ tone }: { tone: KpiDeltaTone }) {
  switch (tone) {
    case 'positive':
      return <TrendingUpIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'negative':
      return <TrendingDownIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'neutral':
      return <MinusIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

export interface KpiCardProps extends Omit<KpiItem, 'id'>, VariantProps<typeof kpiCardVariants> {
  /** Semantic heading level for the metric label. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Renders a fixed-dimension skeleton card to avoid Cumulative Layout Shift. */
  loading?: boolean
  className?: string
}

/**
 * Individual KPI metric card with tabular numerals, trend indicator, and zero-CLS skeleton state.
 */
export function KpiCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  deltaLabel,
  description,
  icon,
  badge,
  href,
  linkLabel,
  action,
  density = 'comfortable',
  headingLevel = 'h3',
  loading = false,
  className,
}: KpiCardProps) {
  const Heading = headingLevel

  if (loading) {
    return (
      <article aria-hidden="true" className={cn(kpiCardVariants({ density }), className)}>
        <div className="flex items-center justify-between gap-2">
          <Skeleton variant="text" width="55%" height={14} />
          <Skeleton variant="circle" width={28} height={28} />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton variant="text" width="45%" height={28} />
          <Skeleton variant="text" width="65%" height={14} />
        </div>
      </article>
    )
  }

  return (
    <article className={cn(kpiCardVariants({ density }), className)}>
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="m-0 text-xs font-semibold tracking-wide text-am-muted uppercase">
            {label}
          </Heading>
          {badge ? <div className="mt-0.5">{badge}</div> : null}
        </div>
        {icon ? (
          <span
            aria-hidden="true"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-am-md bg-am-surface-muted text-am-primary"
          >
            {icon}
          </span>
        ) : null}
      </header>

      <div className="flex flex-col gap-1.5">
        <div
          className={cn(
            'font-semibold tracking-tight text-am-foreground tabular-nums',
            density === 'compact' ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl',
          )}
        >
          {value}
        </div>

        {delta || deltaLabel ? (
          <div className="flex flex-wrap items-center gap-2">
            {delta ? (
              <span className={deltaBadgeVariants({ tone: deltaTone })}>
                <DeltaIcon tone={deltaTone} />
                <VisuallyHidden>{deltaScreenReaderPrefix[deltaTone]}</VisuallyHidden>
                <span>{delta}</span>
              </span>
            ) : null}
            {deltaLabel ? <span className="text-xs text-am-muted">{deltaLabel}</span> : null}
          </div>
        ) : null}

        {description ? <p className="m-0 text-xs text-am-muted">{description}</p> : null}
      </div>

      {href || action ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-am-border pt-2.5">
          {href ? (
            <a
              href={href}
              aria-label={linkLabel ?? `View details for ${label}`}
              className="inline-flex min-h-6 items-center gap-1 text-xs font-semibold text-am-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <span>View details</span>
              <ArrowRightIcon aria-hidden="true" className="size-3.5 shrink-0" />
            </a>
          ) : null}
          {action}
        </footer>
      ) : null}
    </article>
  )
}

export interface KpiGridProps {
  /** Data-driven list of KPI metric items. */
  items?: readonly KpiItem[]
  /** Composable `KpiCard` children when not passing `items`. */
  children?: ReactNode
  /** Responsive grid column counts across mobile, tablet, and desktop breakpoints. */
  columns?: ResponsiveValue<KpiGridColumns>
  /** Card spacing density. */
  density?: 'comfortable' | 'compact'
  /** Displays zero-CLS skeleton cards and marks the grid `aria-busy`. */
  loading?: boolean
  /** Number of skeleton cards rendered while `loading` is true. */
  skeletonCount?: number
  /** Accessible landmark label for the KPI grid section. */
  ariaLabel?: string
  /** Semantic heading level applied to data-driven `items`. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

/**
 * Responsive KPI dashboard card grid with semantic list structure,
 * non-color-only trend indicators, and zero-CLS loading skeletons.
 */
export function KpiGrid({
  items,
  children,
  columns = { mobile: 1, tablet: 2, desktop: 4 },
  density = 'comfortable',
  loading = false,
  skeletonCount = 4,
  ariaLabel = 'Key performance indicators',
  headingLevel = 'h3',
  className,
}: KpiGridProps) {
  const columnClasses = resolveGridColumnClasses(columns)
  const gapClass = density === 'compact' ? 'gap-3' : 'gap-4'

  const renderContent = () => {
    if (loading) {
      return Array.from({ length: skeletonCount }, (_, index) => (
        <li key={`kpi-skeleton-${index}`} className="min-w-0">
          <KpiCard label="" value="" density={density} loading />
        </li>
      ))
    }

    if (items && items.length > 0) {
      return items.map((item, index) => (
        <li key={item.id ?? `${item.label}-${index}`} className="min-w-0">
          <KpiCard
            label={item.label}
            value={item.value}
            delta={item.delta}
            deltaTone={item.deltaTone}
            deltaLabel={item.deltaLabel}
            description={item.description}
            icon={item.icon}
            badge={item.badge}
            href={item.href}
            linkLabel={item.linkLabel}
            action={item.action}
            density={density}
            headingLevel={headingLevel}
          />
        </li>
      ))
    }

    return Children.map(children, (child, index) => (
      <li key={index} className="min-w-0">
        {child}
      </li>
    ))
  }

  return (
    <section aria-label={ariaLabel} aria-busy={loading || undefined} className={className}>
      {loading ? (
        <VisuallyHidden role="status" aria-live="polite">
          Loading key performance indicators
        </VisuallyHidden>
      ) : null}
      <ul className={cn('m-0 grid list-none p-0', columnClasses, gapClass)}>{renderContent()}</ul>
    </section>
  )
}
