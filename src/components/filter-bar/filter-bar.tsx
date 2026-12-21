import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { CloseIcon, FilterIcon } from '../icon'

/**
 * Single active filter chip rendered inside FilterBar.
 */
export interface FilterBarItem {
  id: string
  label: string
  group?: string
  value?: string
  disabled?: boolean
}

/**
 * Props for the FilterBar component.
 */
export interface FilterBarProps {
  /** Currently active filters to display as removable chips. */
  filters: readonly FilterBarItem[]
  /** Callback fired when an individual filter chip is removed. */
  onRemove?: (id: string, filter: FilterBarItem) => void
  /** Callback fired when the user clicks the clear-all button. */
  onClearAll?: () => void
  /** Optional matching result count displayed in the summary bar. */
  resultCount?: number
  /** Formatter for the result count text. */
  resultLabel?: (count: number) => string
  /** Accessible label for the filter bar region. */
  label?: string
  /** Label for the clear-all action button. */
  clearAllLabel?: string
  /** Optional message shown when there are no active filters. */
  emptyMessage?: string
  /** Maximum number of visible filter chips before collapsing the remainder. */
  maxVisible?: number
  /** Optional trailing controls (e.g., sort selector or view toggle). */
  trailing?: ReactNode
  /** Disables chip removal and clear-all controls. */
  disabled?: boolean
  className?: string
}

const defaultResultLabel = (count: number) => `${count} ${count === 1 ? 'result' : 'results'}`

/**
 * Horizontal active-filter summary bar with individual chip removal,
 * optional result count, progressive chip overflow, and clear-all action.
 */
export function FilterBar({
  filters,
  onRemove,
  onClearAll,
  resultCount,
  resultLabel = defaultResultLabel,
  label = 'Active filters',
  clearAllLabel = 'Clear all',
  emptyMessage,
  maxVisible,
  trailing,
  disabled = false,
  className,
}: FilterBarProps) {
  const [showAll, setShowAll] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const hasFilters = filters.length > 0

  if (!hasFilters && !emptyMessage && resultCount === undefined && !trailing) {
    return null
  }

  const hasOverflow = maxVisible !== undefined && filters.length > maxVisible
  const visibleFilters = hasOverflow && !showAll ? filters.slice(0, maxVisible) : filters
  const hiddenCount = hasOverflow ? filters.length - (maxVisible ?? 0) : 0

  const handleRemove = (item: FilterBarItem) => {
    if (disabled || item.disabled) return
    const readable = item.group ? `${item.group}: ${item.label}` : item.label
    setAnnouncement(`Removed filter ${readable}.`)
    onRemove?.(item.id, item)
  }

  const handleClearAll = () => {
    if (disabled || !hasFilters) return
    setAnnouncement('All filters cleared.')
    onClearAll?.()
  }

  return (
    <section
      aria-label={label}
      className={cn(
        'flex min-h-11 flex-wrap items-center justify-between gap-3 rounded-am-lg border border-am-border bg-am-surface px-3.5 py-2 text-am-foreground',
        disabled && 'opacity-65',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {resultCount !== undefined ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-am-muted tabular-nums">
            <FilterIcon aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{resultLabel(resultCount)}</span>
          </span>
        ) : null}

        {hasFilters ? (
          <ul aria-label={label} className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
            {visibleFilters.map((filter) => {
              const isChipDisabled = Boolean(disabled || filter.disabled)
              const readable = filter.group ? `${filter.group}: ${filter.label}` : filter.label

              return (
                <li key={filter.id}>
                  <span className="inline-flex min-h-7 items-center gap-1 rounded-am-full border border-am-border bg-am-secondary py-0.5 pr-1 pl-2.5 text-xs font-medium text-am-secondary-fg">
                    {filter.group ? <span className="text-am-muted">{filter.group}:</span> : null}
                    <span>{filter.label}</span>
                    {onRemove ? (
                      <button
                        type="button"
                        disabled={isChipDisabled}
                        aria-label={`Remove ${readable} filter`}
                        onClick={() => handleRemove(filter)}
                        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-am-full text-am-secondary-fg transition-colors hover:bg-am-surface hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-am-focus disabled:pointer-events-none disabled:opacity-50"
                      >
                        <CloseIcon aria-hidden="true" className="size-3" />
                      </button>
                    ) : null}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : emptyMessage ? (
          <span className="text-xs text-am-muted">{emptyMessage}</span>
        ) : null}

        {hasOverflow ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex min-h-7 cursor-pointer items-center rounded-am-full border border-am-border bg-am-surface-muted px-2.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:pointer-events-none"
          >
            {showAll ? 'Show less' : `+${hiddenCount} more`}
          </button>
        ) : null}

        {hasFilters && onClearAll ? (
          <button
            type="button"
            disabled={disabled}
            onClick={handleClearAll}
            className="inline-flex min-h-7 cursor-pointer items-center rounded-am-sm px-2 text-xs font-semibold text-am-primary transition-colors hover:bg-am-secondary hover:text-am-secondary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:pointer-events-none disabled:opacity-50"
          >
            {clearAllLabel}
          </button>
        ) : null}
      </div>

      {trailing ? <div className="flex shrink-0 items-center gap-2">{trailing}</div> : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </section>
  )
}
