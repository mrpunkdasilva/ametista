import { X } from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '../../components/button/button'
import { Checkbox } from '../../components/checkbox/checkbox'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Aside, Box, Heading, Inline, List, ListItem, Span, Stack, Text } from '../../primitives'

export interface FacetFilterOption {
  /** Option value stored in selected filter state. */
  value: string
  /** Display label for the filter option. */
  label: string
  /** Optional item count matching this option. */
  count?: number
  /** Disables interaction with this option. */
  disabled?: boolean
}

export interface FacetFilterGroup {
  /** Unique group identifier used as key in selected filters. */
  id: string
  /** Visible heading for the filter group. */
  label: string
  /** Selectable options within this group. */
  options: FacetFilterOption[]
}

export interface FacetedFilterSidebarProps {
  /** Filter groups rendered as checkbox lists. */
  groups: FacetFilterGroup[]
  /** Controlled selected filter values keyed by group id. */
  selectedFilters?: Record<string, string[]>
  /** Initial selected filter values when uncontrolled. */
  defaultSelectedFilters?: Record<string, string[]>
  /** Callback fired when selected filters change. */
  onFiltersChange?: (filters: Record<string, string[]>) => void
  /** Sidebar heading title. */
  title?: string
  /** Accessible label for the `<aside>` landmark. */
  ariaLabel?: string
  /** Label for the clear all filters button. */
  clearLabel?: string
  className?: string
}

interface ActiveFilterChip {
  groupId: string
  groupLabel: string
  value: string
  optionLabel: string
}

/** Faceted product filter sidebar with checkbox groups, counts, removable chips, and clear action. */
export function FacetedFilterSidebar({
  groups,
  selectedFilters,
  defaultSelectedFilters = {},
  onFiltersChange,
  title = 'Filtros',
  ariaLabel = 'Filtros de produtos',
  clearLabel = 'Limpar filtros',
  className,
}: FacetedFilterSidebarProps) {
  const [filters, setFilters] = useControllableState<Record<string, string[]>>({
    value: selectedFilters,
    defaultValue: defaultSelectedFilters,
    onChange: onFiltersChange,
  })

  const activeChips = useMemo<ActiveFilterChip[]>(() => {
    const chips: ActiveFilterChip[] = []
    for (const group of groups) {
      const selectedValues = filters[group.id] ?? []
      for (const value of selectedValues) {
        const option = group.options.find((entry) => entry.value === value)
        if (option) {
          chips.push({
            groupId: group.id,
            groupLabel: group.label,
            value: option.value,
            optionLabel: option.label,
          })
        }
      }
    }
    return chips
  }, [filters, groups])

  const handleToggleOption = (groupId: string, optionValue: string) => {
    const currentGroupValues = filters[groupId] ?? []
    const isSelected = currentGroupValues.includes(optionValue)
    const nextGroupValues = isSelected
      ? currentGroupValues.filter((item) => item !== optionValue)
      : [...currentGroupValues, optionValue]

    const nextFilters: Record<string, string[]> = { ...filters }
    if (nextGroupValues.length > 0) {
      nextFilters[groupId] = nextGroupValues
    } else {
      delete nextFilters[groupId]
    }
    setFilters(nextFilters)
  }

  const handleClearAll = () => {
    setFilters({})
  }

  return (
    <Aside
      aria-label={ariaLabel}
      padding={4}
      background="surface"
      radius="lg"
      border
      className={cn('w-full', className)}
    >
      <Stack space={4}>
        <Inline align="center" className="justify-between gap-2">
          <Heading level={2} variant="title-3">
            {title}
          </Heading>
          {activeChips.length > 0 ? (
            <Button variant="link" size="sm" onClick={handleClearAll} className="px-0">
              {clearLabel}
            </Button>
          ) : null}
        </Inline>

        {activeChips.length > 0 ? (
          <Box>
            <Text variant="caption" color="muted" className="mb-2">
              Filtros ativos ({activeChips.length})
            </Text>
            <List aria-label="Filtros ativos" className="flex flex-wrap gap-1.5">
              {activeChips.map((chip) => (
                <ListItem key={`${chip.groupId}-${chip.value}`}>
                  <button
                    type="button"
                    onClick={() => handleToggleOption(chip.groupId, chip.value)}
                    aria-label={`Remover filtro ${chip.groupLabel}: ${chip.optionLabel}`}
                    className="inline-flex items-center gap-1 rounded-am-full border border-am-border bg-am-secondary px-2.5 py-1 text-xs font-medium text-am-secondary-fg transition-colors hover:bg-am-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <Span>{chip.optionLabel}</Span>
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </ListItem>
              ))}
            </List>
          </Box>
        ) : null}

        <Stack space={4}>
          {groups.map((group) => {
            const selectedGroupValues = filters[group.id] ?? []
            return (
              <Box
                key={group.id}
                className="border-t border-am-border pt-4 first:border-t-0 first:pt-0"
              >
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-2 text-sm font-semibold text-am-foreground">
                    {group.label}
                  </legend>
                  <List className="space-y-0.5">
                    {group.options.map((option) => {
                      const checked = selectedGroupValues.includes(option.value)
                      return (
                        <ListItem key={option.value}>
                          <Checkbox
                            checked={checked}
                            disabled={option.disabled}
                            onChange={() => handleToggleOption(group.id, option.value)}
                            label={
                              <Span className="flex items-center justify-between gap-2">
                                <Span>{option.label}</Span>
                                {option.count !== undefined ? (
                                  <Span className="text-xs text-am-muted">({option.count})</Span>
                                ) : null}
                              </Span>
                            }
                          />
                        </ListItem>
                      )
                    })}
                  </List>
                </fieldset>
              </Box>
            )
          })}
        </Stack>
      </Stack>
    </Aside>
  )
}
