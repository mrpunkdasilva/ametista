import { cn } from '../../lib/cn'
import { Box, Region } from '../../primitives'
import { StatCard, type StatCardProps } from './stat-card'

export interface MetricStripProps {
  /** List of metric card definitions. */
  items: readonly (StatCardProps & { id?: string })[]
  /** Number of columns on large viewports (defaults to 2, 3, or 4 based on item count). */
  columns?: 2 | 3 | 4
  /** Accessible label for the metrics landmark. */
  label?: string
  /** Additional container classes. */
  className?: string
}

const columnClasses = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
} as const

/**
 * Responsive 2-to-4 column KPI strip rendering a collection of StatCard items.
 */
export function MetricStrip({
  items,
  columns,
  label = 'Indicadores principais',
  className,
}: MetricStripProps) {
  const resolvedColumns =
    columns ?? (items.length <= 2 ? 2 : items.length === 3 ? 3 : 4)

  return (
    <Region aria-label={label} className={cn('w-full', className)}>
      <Box className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', columnClasses[resolvedColumns])}>
        {items.map((item, index) => (
          <StatCard key={item.id ?? `${item.label}-${index}`} {...item} />
        ))}
      </Box>
    </Region>
  )
}
