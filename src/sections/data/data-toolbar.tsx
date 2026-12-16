import { LayoutGrid, List, Search, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Input } from '../../components/input/input'
import { cn } from '../../lib/cn'
import { Box, Inline, Span, Stack } from '../../primitives'

export interface DataToolbarFilter {
  id: string
  label: string
}

export interface DataToolbarProps {
  /** Controlled search query value. */
  searchValue?: string
  /** Callback fired when search input changes. */
  onSearchChange?: (value: string) => void
  /** Placeholder text for the search input. */
  searchPlaceholder?: string
  /** Accessible label for the search input. */
  searchLabel?: string
  /** Active filter chips displayed in the toolbar. */
  filters?: readonly DataToolbarFilter[]
  /** Callback fired when a filter chip remove button is clicked. */
  onRemoveFilter?: (id: string) => void
  /** Active layout view mode. */
  viewMode?: 'grid' | 'list'
  /** Callback fired when view mode changes. */
  onViewModeChange?: (mode: 'grid' | 'list') => void
  /** Optional trailing action slot (e.g., export or create buttons). */
  actions?: ReactNode
  /** Additional container classes. */
  className?: string
}

/**
 * Data management toolbar combining search input, removable filter chips, view mode toggle, and actions.
 */
export function DataToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar registros...',
  searchLabel = 'Buscar registros',
  filters,
  onRemoveFilter,
  viewMode,
  onViewModeChange,
  actions,
  className,
}: DataToolbarProps) {
  const showSearch = onSearchChange !== undefined || searchValue !== undefined
  const showViewToggle = viewMode !== undefined || onViewModeChange !== undefined

  return (
    <Stack
      space={3}
      className={cn(
        'rounded-am-lg border border-am-border bg-am-surface p-3 shadow-am-sm',
        className,
      )}
    >
      <Box className="flex flex-wrap items-center justify-between gap-3">
        {showSearch ? (
          <Box className="min-w-[220px] flex-1 sm:max-w-xs">
            <Input
              label={searchLabel}
              hideLabel
              type="search"
              size="sm"
              value={searchValue ?? ''}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder={searchPlaceholder}
              prefix={<Search className="size-4 text-am-muted" aria-hidden="true" />}
            />
          </Box>
        ) : (
          <Box />
        )}

        <Inline space={2}>
          {showViewToggle ? (
            <Box
              role="group"
              aria-label="Modo de visualização"
              className="inline-flex rounded-am-md border border-am-border bg-am-surface-muted p-0.5"
            >
              <button
                type="button"
                aria-label="Visualização em grade"
                aria-pressed={viewMode === 'grid'}
                onClick={() => onViewModeChange?.('grid')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-am-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  viewMode === 'grid'
                    ? 'bg-am-surface text-am-foreground shadow-am-sm'
                    : 'text-am-muted hover:text-am-foreground',
                )}
              >
                <LayoutGrid className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Visualização em lista"
                aria-pressed={viewMode === 'list'}
                onClick={() => onViewModeChange?.('list')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-am-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                  viewMode === 'list'
                    ? 'bg-am-surface text-am-foreground shadow-am-sm'
                    : 'text-am-muted hover:text-am-foreground',
                )}
              >
                <List className="size-4" aria-hidden="true" />
              </button>
            </Box>
          ) : null}

          {actions ? <Inline space={2}>{actions}</Inline> : null}
        </Inline>
      </Box>

      {filters && filters.length > 0 ? (
        <Inline space={2} aria-label="Filtros ativos">
          {filters.map((filter) => (
            <Span
              key={filter.id}
              className="inline-flex items-center gap-1.5 rounded-am-full border border-am-border bg-am-secondary px-2.5 py-0.5 text-xs font-medium text-am-secondary-fg"
            >
              <Span>{filter.label}</Span>
              {onRemoveFilter ? (
                <button
                  type="button"
                  aria-label={`Remover filtro ${filter.label}`}
                  onClick={() => onRemoveFilter(filter.id)}
                  className="inline-flex size-4 items-center justify-center rounded-am-full text-am-secondary-fg transition-colors hover:bg-am-primary/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-am-focus"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              ) : null}
            </Span>
          ))}
        </Inline>
      ) : null}
    </Stack>
  )
}
