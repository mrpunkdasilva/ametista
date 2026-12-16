import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Article, Box, Inline, Span } from '../../primitives'

export interface StatCardProps {
  /** Metric label. */
  label: string
  /** Main formatted metric value. */
  value: string | number
  /** Optional relative or absolute delta text (e.g., "+12,4%"). */
  change?: string
  /** Direction of the metric trend. */
  trend?: 'up' | 'down' | 'neutral'
  /** Optional decorative icon displayed in the card header. */
  icon?: ReactNode
  /** Optional supporting context or comparison period. */
  description?: string
  /** Additional container classes. */
  className?: string
}

const trendClasses = {
  up: 'bg-am-success-surface text-am-success',
  down: 'bg-am-danger-surface text-am-danger',
  neutral: 'bg-am-surface-muted text-am-muted',
} as const

/**
 * KPI / metric summary card displaying a primary value, optional trend badge, icon, and description.
 */
export function StatCard({
  label,
  value,
  change,
  trend = 'neutral',
  icon,
  description,
  className,
}: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus

  return (
    <Article
      background="surface"
      radius="lg"
      border
      padding={5}
      className={cn('flex flex-col justify-between gap-3 shadow-am-sm', className)}
    >
      <Box className="flex items-start justify-between gap-3">
        <Span className="text-sm leading-5 font-medium text-am-muted">
          {label}
        </Span>
        {icon ? (
          <Span
            aria-hidden="true"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-am-md bg-am-surface-muted text-am-primary"
          >
            {icon}
          </Span>
        ) : null}
      </Box>

      <Box className="text-2xl font-bold tracking-tight text-am-foreground">
        {value}
      </Box>

      {change || description ? (
        <Inline space={2}>
          {change ? (
            <Span
              className={cn(
                'inline-flex items-center gap-1 rounded-am-full px-2 py-0.5 text-xs font-semibold',
                trendClasses[trend],
              )}
            >
              <TrendIcon className="size-3.5" aria-hidden="true" />
              <Span>{change}</Span>
            </Span>
          ) : null}
          {description ? (
            <Span className="text-xs leading-4 text-am-muted">
              {description}
            </Span>
          ) : null}
        </Inline>
      ) : null}
    </Article>
  )
}
