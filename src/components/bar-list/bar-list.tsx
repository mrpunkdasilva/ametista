import type { ReactNode } from 'react'
import { ExternalLinkIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type BarListTone = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral'
export type BarListSortOrder = 'none' | 'ascending' | 'descending'

export interface BarListItem {
  /** Optional unique key for list rendering. */
  id?: string
  /** Display name of the compared item. */
  name: string
  /** Numeric value used to compute proportional bar width. */
  value: number
  /** Optional pre-formatted display value; overrides `valueFormatter`. */
  formattedValue?: string
  /** Optional navigation URL turning the item name into an accessible link. */
  href?: string
  /** Optional link target attribute (e.g., `'_blank'`). */
  target?: string
  /** Optional leading decorative icon. */
  icon?: ReactNode
  /** Optional per-item bar color tone override. */
  tone?: BarListTone
}

export interface BarListProps {
  /** Items to compare proportionally. */
  data: readonly BarListItem[]
  /** Formatter applied to numeric values when `formattedValue` is omitted. */
  valueFormatter?: (value: number) => string
  /** Optional sorting applied before rendering. */
  sortOrder?: BarListSortOrder
  /** Optional explicit maximum value for scale normalization. */
  maxValue?: number
  /** Default bar fill tone. */
  tone?: BarListTone
  /** Enables compositor-only scale transition on bar updates. */
  showAnimation?: boolean
  /** Accessible label describing the comparison list. */
  label?: string
  /** Message shown when `data` is empty. */
  emptyLabel?: string
  className?: string
}

const toneBarClasses: Record<BarListTone, string> = {
  primary: 'bg-am-primary',
  secondary: 'bg-am-secondary-fg',
  success: 'bg-am-success',
  warning: 'bg-am-warning',
  danger: 'bg-am-danger',
  neutral: 'bg-am-muted',
}

function sortItems(items: readonly BarListItem[], sortOrder: BarListSortOrder): BarListItem[] {
  if (sortOrder === 'none') return [...items]
  return [...items].sort((a, b) =>
    sortOrder === 'ascending' ? a.value - b.value : b.value - a.value,
  )
}

/**
 * Horizontal proportional bar comparison list with zero-CLS compositor scaling,
 * tabular numeric alignment, and semantic link/list markup.
 */
export function BarList({
  data,
  valueFormatter,
  sortOrder = 'none',
  maxValue,
  tone = 'primary',
  showAnimation = true,
  label = 'Comparison list',
  emptyLabel = 'No data available',
  className,
}: BarListProps) {
  if (data.length === 0) {
    return (
      <div aria-label={label} className={cn('text-sm text-am-muted', className)}>
        {emptyLabel}
      </div>
    )
  }

  const orderedItems = sortItems(data, sortOrder)
  const computedMax = Math.max(...orderedItems.map((item) => Math.max(0, item.value)), 0)
  const resolvedMax = maxValue !== undefined ? Math.max(0, maxValue) : computedMax

  return (
    <ul aria-label={label} className={cn('m-0 flex list-none flex-col gap-3 p-0', className)}>
      {orderedItems.map((item, index) => {
        const safeValue = Math.max(0, item.value)
        const ratio = resolvedMax > 0 ? Math.min(1, safeValue / resolvedMax) : 0
        const displayValue =
          item.formattedValue ?? (valueFormatter ? valueFormatter(item.value) : String(item.value))
        const resolvedTone = item.tone ?? tone
        const opensNewTab = item.target === '_blank'

        return (
          <li key={item.id ?? `${item.name}-${index}`} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex min-w-0 items-center gap-2 text-am-foreground">
                {item.icon ? (
                  <span aria-hidden="true" className="inline-flex shrink-0 text-am-muted">
                    {item.icon}
                  </span>
                ) : null}

                {item.href ? (
                  <a
                    href={item.href}
                    target={item.target}
                    rel={opensNewTab ? 'noreferrer noopener' : undefined}
                    className="inline-flex min-h-6 min-w-0 items-center gap-1.5 truncate font-medium text-am-foreground underline-offset-4 hover:text-am-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
                  >
                    <span className="truncate">{item.name}</span>
                    {opensNewTab ? (
                      <>
                        <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                        <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0" />
                      </>
                    ) : null}
                  </a>
                ) : (
                  <span className="truncate font-medium">{item.name}</span>
                )}
              </div>

              <span className="shrink-0 font-semibold tabular-nums text-am-foreground">
                {displayValue}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="h-2 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
            >
              <div
                className={cn(
                  'h-full w-full origin-left rounded-am-full',
                  toneBarClasses[resolvedTone],
                  showAnimation &&
                    'transition-transform duration-300 motion-reduce:transition-none',
                )}
                style={{ transform: `scaleX(${ratio})` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
