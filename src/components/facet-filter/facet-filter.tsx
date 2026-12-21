import { useId, useState } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Badge } from '../badge/badge'
import { CheckIcon, ChevronDownIcon, FilterIcon } from '../icon'

/**
 * Single selectable option within a facet filter group.
 */
export interface FacetFilterOption {
  value: string
  label: string
  count?: number
  disabled?: boolean
}

/**
 * Group of related facet options (e.g., Category, Status, Price range).
 */
export interface FacetFilterGroup {
  id: string
  label: string
  options: readonly FacetFilterOption[]
  defaultOpen?: boolean
  maxVisibleOptions?: number
}

/**
 * Map of facet group IDs to arrays of selected option values.
 */
export type FacetFilterValues = Record<string, string[]>

/**
 * Props for the FacetFilter component.
 */
export interface FacetFilterProps {
  /** Facet groups to render. */
  groups: readonly FacetFilterGroup[]
  /** Controlled selected filter values keyed by group ID. */
  value?: FacetFilterValues
  /** Initial selected filter values when uncontrolled. */
  defaultValue?: FacetFilterValues
  /** Callback fired whenever the selected facet values change. */
  onChange?: (value: FacetFilterValues) => void
  /** Optional callback fired after clearing all active filters. */
  onClearAll?: () => void
  /** Visual arrangement for sidebar panels or inline horizontal toolbars. */
  layout?: 'sidebar' | 'inline'
  /** Heading text displayed at the top of the filter group. */
  title?: string
  /** Accessible label for the filter region. Defaults to `title`. */
  ariaLabel?: string
  /** Label for the clear-all action button. */
  clearAllLabel?: string
  /** Shows option match counts when provided. */
  showCounts?: boolean
  /** Shows total active filter count badge in the header. */
  showActiveCount?: boolean
  /** Allows collapsing and expanding individual facet groups. */
  collapsible?: boolean
  /** Disables all filter interactions. */
  disabled?: boolean
  className?: string
}

function countSelectedValues(values: FacetFilterValues): number {
  return Object.values(values).reduce((total, items) => total + items.length, 0)
}

/**
 * Accessible multi-facet filter group supporting sidebar and inline layouts,
 * collapsible sections, progressive option disclosure, and one-click clear-all.
 */
export function FacetFilter({
  groups,
  value,
  defaultValue = {},
  onChange,
  onClearAll,
  layout = 'sidebar',
  title = 'Filters',
  ariaLabel,
  clearAllLabel = 'Clear all',
  showCounts = true,
  showActiveCount = true,
  collapsible = true,
  disabled = false,
  className,
}: FacetFilterProps) {
  const baseId = useId()
  const [selectedValues, setSelectedValues] = useControllableState<FacetFilterValues>({
    value,
    defaultValue,
    onChange,
  })

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((group) => [group.id, group.defaultOpen ?? true])),
  )
  const [expandedOptions, setExpandedOptions] = useState<Record<string, boolean>>({})
  const [announcement, setAnnouncement] = useState('')

  const totalSelected = countSelectedValues(selectedValues)

  const toggleGroup = (groupId: string) => {
    if (!collapsible) return
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !(prev[groupId] ?? true),
    }))
  }

  const toggleOption = (group: FacetFilterGroup, option: FacetFilterOption) => {
    if (disabled || option.disabled) return

    const currentGroupValues = selectedValues[group.id] ?? []
    const isChecked = currentGroupValues.includes(option.value)
    const nextGroupValues = isChecked
      ? currentGroupValues.filter((item) => item !== option.value)
      : [...currentGroupValues, option.value]

    const nextValues: FacetFilterValues = { ...selectedValues }
    if (nextGroupValues.length > 0) {
      nextValues[group.id] = nextGroupValues
    } else {
      delete nextValues[group.id]
    }

    const nextCount = countSelectedValues(nextValues)
    setSelectedValues(nextValues)
    setAnnouncement(
      `${option.label} ${isChecked ? 'removed' : 'applied'}. ${nextCount} ${
        nextCount === 1 ? 'filter' : 'filters'
      } active.`,
    )
  }

  const handleClearAll = () => {
    if (disabled || totalSelected === 0) return
    setSelectedValues({})
    setAnnouncement('All filters cleared.')
    onClearAll?.()
  }

  const toggleShowMore = (groupId: string) => {
    setExpandedOptions((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }))
  }

  return (
    <section
      aria-label={ariaLabel ?? title}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface text-am-foreground',
        layout === 'sidebar' ? 'w-full p-4' : 'w-full px-4 py-3',
        disabled && 'opacity-65',
        className,
      )}
    >
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-b border-am-border pb-3">
        <div className="flex items-center gap-2">
          <FilterIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
          <h2 className="text-sm font-semibold text-am-foreground">{title}</h2>
          {showActiveCount && totalSelected > 0 ? (
            <Badge tone="primary" className="tabular-nums">
              {totalSelected}
            </Badge>
          ) : null}
        </div>

        <button
          type="button"
          disabled={disabled || totalSelected === 0}
          onClick={handleClearAll}
          className={cn(
            'inline-flex min-h-8 items-center rounded-am-sm px-2 text-xs font-semibold transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            totalSelected > 0 && !disabled
              ? 'cursor-pointer text-am-primary hover:bg-am-secondary hover:text-am-secondary-fg'
              : 'cursor-default text-am-muted opacity-50',
          )}
        >
          {clearAllLabel}
        </button>
      </div>

      <div
        className={cn(
          layout === 'sidebar'
            ? 'divide-y divide-am-border'
            : 'grid gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {groups.map((group) => {
          const isOpen = collapsible ? (openGroups[group.id] ?? true) : true
          const panelId = `${baseId}-panel-${group.id}`
          const groupSelected = selectedValues[group.id] ?? []
          const isShowingAll = expandedOptions[group.id] ?? false
          const hasOverflow =
            group.maxVisibleOptions !== undefined && group.options.length > group.maxVisibleOptions
          const visibleOptions =
            hasOverflow && !isShowingAll
              ? group.options.slice(0, group.maxVisibleOptions)
              : group.options
          const hiddenCount = hasOverflow
            ? group.options.length - (group.maxVisibleOptions ?? 0)
            : 0

          return (
            <div key={group.id} className={cn(layout === 'sidebar' ? 'py-3 last:pb-0' : 'min-w-0')}>
              {collapsible ? (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  disabled={disabled}
                  onClick={() => toggleGroup(group.id)}
                  className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-am-sm py-1 text-left text-xs font-semibold tracking-wide text-am-foreground uppercase transition-colors hover:text-am-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-2">
                    <span>{group.label}</span>
                    {groupSelected.length > 0 ? (
                      <span className="rounded-am-full bg-am-secondary px-1.5 py-0.5 text-[11px] font-semibold text-am-secondary-fg tabular-nums">
                        {groupSelected.length}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDownIcon
                    aria-hidden="true"
                    className={cn(
                      'size-4 shrink-0 text-am-muted transition-transform duration-200',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
              ) : (
                <p className="flex min-h-8 items-center gap-2 text-xs font-semibold tracking-wide text-am-foreground uppercase">
                  <span>{group.label}</span>
                  {groupSelected.length > 0 ? (
                    <span className="rounded-am-full bg-am-secondary px-1.5 py-0.5 text-[11px] font-semibold text-am-secondary-fg tabular-nums">
                      {groupSelected.length}
                    </span>
                  ) : null}
                </p>
              )}

              {isOpen ? (
                <fieldset id={panelId} className="m-0 mt-1.5 border-0 p-0">
                  <legend className="sr-only">{group.label}</legend>
                  <ul
                    className={cn(
                      'm-0 list-none p-0',
                      layout === 'inline' ? 'flex flex-wrap gap-1.5' : 'flex flex-col gap-0.5',
                    )}
                  >
                    {visibleOptions.map((option) => {
                      const isChecked = groupSelected.includes(option.value)
                      const isOptionDisabled = Boolean(disabled || option.disabled)

                      return (
                        <li key={option.value}>
                          <label
                            className={cn(
                              'flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-am-sm px-2 py-1 text-sm transition-colors',
                              layout === 'inline' &&
                                'border border-am-border bg-am-surface px-2.5 text-xs',
                              layout === 'inline' &&
                                isChecked &&
                                'border-am-primary bg-am-secondary text-am-secondary-fg',
                              !isOptionDisabled &&
                                layout === 'sidebar' &&
                                'hover:bg-am-surface-muted',
                              isOptionDisabled && 'cursor-not-allowed opacity-50',
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                disabled={isOptionDisabled}
                                onChange={() => toggleOption(group, option)}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'flex size-4 shrink-0 items-center justify-center rounded-am-sm border-2 border-am-border bg-am-surface transition-colors',
                                  'peer-checked:border-am-primary peer-checked:bg-am-primary peer-checked:[&>svg]:opacity-100',
                                  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-am-focus',
                                )}
                              >
                                <CheckIcon className="size-3 text-am-primary-fg opacity-0" />
                              </span>
                              <span className="truncate text-am-foreground">{option.label}</span>
                            </span>
                            {showCounts && option.count !== undefined ? (
                              <span className="shrink-0 text-xs text-am-muted tabular-nums">
                                {option.count}
                              </span>
                            ) : null}
                          </label>
                        </li>
                      )
                    })}
                  </ul>

                  {hasOverflow ? (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleShowMore(group.id)}
                      className="mt-1 inline-flex min-h-8 cursor-pointer items-center rounded-am-sm px-2 text-xs font-medium text-am-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus disabled:pointer-events-none"
                    >
                      {isShowingAll ? 'Show less' : `Show ${hiddenCount} more`}
                    </button>
                  ) : null}
                </fieldset>
              ) : null}
            </div>
          )
        })}
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </section>
  )
}
