import { type ReactNode, useEffect, useMemo, useRef } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Box, Inline, Region, Span, Stack, Text } from '../../primitives'
import { Checkbox } from '../checkbox/checkbox'
import { EmptyState } from '../empty-state/empty-state'
import { Pagination } from '../pagination/pagination'
import { Skeleton } from '../skeleton/skeleton'
import { Table, type SortDirection, type TableProps } from '../table/table'

export type DataTableSort = {
  key: string
  direction: 'asc' | 'desc'
} | null

export interface DataTableColumn<T> {
  /** Unique column identifier and fallback property key. */
  key: string
  /** Header content rendered inside `<Table.Head>`. */
  header: ReactNode
  /** Custom cell renderer. Falls back to `row[key]` when omitted. */
  cell?: (row: T, index: number) => ReactNode
  /** Enables sorting on this column. */
  sortable?: boolean
  /** Custom value extractor used for client-side sorting. */
  sortValue?: (row: T) => string | number | Date | null | undefined
  /** Horizontal alignment for header and body cells. */
  align?: 'left' | 'center' | 'right'
  /** Applies tabular-nums and right alignment when `align` is omitted. */
  numeric?: boolean
  /** Pins the column to the left or right edge during horizontal scrolling. */
  sticky?: 'left' | 'right'
  /** Optional CSS width for the column. */
  width?: number | string
  /** Additional class names applied to both header and body cells. */
  className?: string
}

export interface DataTableProps<T> {
  /** Dataset rendered by the table. */
  data: T[]
  /** Column definitions. */
  columns: DataTableColumn<T>[]
  /** Extracts a unique identifier for each row. Defaults to `row.id` or row index. */
  getRowId?: (row: T, index: number) => string
  /** Optional table caption. */
  caption?: string
  /** Accessible label for the scrollable table region. */
  regionLabel?: string
  /** Visual style variant forwarded to `Table`. */
  variant?: TableProps['variant']
  /** Density forwarded to `Table`. */
  density?: TableProps['density']
  /** Highlights alternating rows. */
  striped?: boolean
  /** Pins the table header to the top when vertically scrolling. */
  stickyHeader?: boolean

  /** Controlled sort state. */
  sort?: DataTableSort
  /** Initial uncontrolled sort state. */
  defaultSort?: DataTableSort
  /** Callback fired when sort state changes. */
  onSortChange?: (sort: DataTableSort) => void

  /** Number of rows per page. Enables pagination when greater than 0. */
  pageSize?: number
  /** Controlled current page (1-based). */
  page?: number
  /** Initial uncontrolled page (1-based). */
  defaultPage?: number
  /** Callback fired when the current page changes. */
  onPageChange?: (page: number) => void
  /** Accessible label for the pagination navigation. */
  paginationLabel?: string

  /** Enables batch row selection checkboxes. */
  selectable?: boolean
  /** Controlled selected row IDs. */
  selectedIds?: string[]
  /** Initial uncontrolled selected row IDs. */
  defaultSelectedIds?: string[]
  /** Callback fired when selection changes. */
  onSelectionChange?: (selectedIds: string[]) => void
  /** Renders contextual batch actions when one or more rows are selected. */
  batchActions?: (selectedIds: string[]) => ReactNode

  /** Displays skeleton placeholder rows instead of data. */
  loading?: boolean
  /** Number of skeleton rows rendered when `loading` is true. */
  loadingRows?: number

  /** Heading shown when `data` is empty and not loading. */
  emptyTitle?: string
  /** Supporting description shown in the empty state. */
  emptyDescription?: string
  /** Primary action rendered in the empty state. */
  emptyAction?: ReactNode
  /** Optional decorative icon rendered in the empty state. */
  emptyIcon?: ReactNode

  className?: string
}

function defaultGetRowId<T>(row: T, index: number): string {
  if (row !== null && typeof row === 'object' && 'id' in row) {
    const id = (row as Record<string, unknown>).id
    if (typeof id === 'string' || typeof id === 'number') {
      return String(id)
    }
  }
  return String(index)
}

function getRawCellValue<T>(row: T, key: string): unknown {
  if (row !== null && typeof row === 'object' && key in row) {
    return (row as Record<string, unknown>)[key]
  }
  return undefined
}

function compareSortValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime()
  }

  if (typeof a === 'number' && typeof b === 'number') {
    return a - b
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

function stickyHeaderClass(sticky?: 'left' | 'right') {
  if (sticky === 'left') {
    return 'sticky left-0 z-20 bg-am-surface-muted border-r border-am-border'
  }
  if (sticky === 'right') {
    return 'sticky right-0 z-20 bg-am-surface-muted border-l border-am-border'
  }
  return undefined
}

function stickyCellClass(sticky?: 'left' | 'right') {
  if (sticky === 'left') {
    return 'sticky left-0 z-10 bg-am-surface border-r border-am-border'
  }
  if (sticky === 'right') {
    return 'sticky right-0 z-10 bg-am-surface border-l border-am-border'
  }
  return undefined
}

/**
 * High-level data table composing `Table`, `Pagination`, `Checkbox`, `Skeleton`, and `EmptyState`
 * with client-side sorting, pagination, batch row selection, and sticky columns.
 */
export function DataTable<T>({
  data,
  columns,
  getRowId = defaultGetRowId,
  caption,
  regionLabel = 'Tabela de dados',
  variant = 'bordered',
  density = 'comfortable',
  striped,
  stickyHeader = false,
  sort,
  defaultSort = null,
  onSortChange,
  pageSize,
  page,
  defaultPage = 1,
  onPageChange,
  paginationLabel = 'Paginação da tabela',
  selectable = false,
  selectedIds,
  defaultSelectedIds = [],
  onSelectionChange,
  batchActions,
  loading = false,
  loadingRows = 5,
  emptyTitle = 'Nenhum registro encontrado',
  emptyDescription,
  emptyAction,
  emptyIcon,
  className,
}: DataTableProps<T>) {
  const [currentSort, setCurrentSort] = useControllableState<DataTableSort>({
    value: sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  })

  const [currentPage, setCurrentPage] = useControllableState<number>({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
  })

  const [currentSelectedIds, setCurrentSelectedIds] = useControllableState<string[]>({
    value: selectedIds,
    defaultValue: defaultSelectedIds,
    onChange: onSelectionChange,
  })

  const sortedData = useMemo(() => {
    if (!currentSort) return data
    const column = columns.find((col) => col.key === currentSort.key)
    if (!column) return data

    const multiplier = currentSort.direction === 'asc' ? 1 : -1
    return [...data].sort((a, b) => {
      const valA = column.sortValue ? column.sortValue(a) : getRawCellValue(a, column.key)
      const valB = column.sortValue ? column.sortValue(b) : getRawCellValue(b, column.key)
      return compareSortValues(valA, valB) * multiplier
    })
  }, [columns, currentSort, data])

  const hasPagination = typeof pageSize === 'number' && pageSize > 0
  const totalPages = hasPagination ? Math.max(1, Math.ceil(sortedData.length / pageSize)) : 1
  const safePage = Math.min(Math.max(1, currentPage), totalPages)

  const visibleData = useMemo(() => {
    if (!hasPagination) return sortedData
    const start = (safePage - 1) * pageSize
    return sortedData.slice(start, start + pageSize)
  }, [hasPagination, pageSize, safePage, sortedData])

  const handleSortToggle = (columnKey: string) => {
    let nextSort: DataTableSort
    if (!currentSort || currentSort.key !== columnKey) {
      nextSort = { key: columnKey, direction: 'asc' }
    } else if (currentSort.direction === 'asc') {
      nextSort = { key: columnKey, direction: 'desc' }
    } else {
      nextSort = null
    }
    setCurrentSort(nextSort)
    if (hasPagination && safePage !== 1) {
      setCurrentPage(1)
    }
  }

  const selectedSet = useMemo(() => new Set(currentSelectedIds), [currentSelectedIds])

  const visibleRowIds = useMemo(
    () =>
      visibleData.map((row, index) => {
        const globalIndex = hasPagination ? (safePage - 1) * pageSize + index : index
        return getRowId(row, globalIndex)
      }),
    [getRowId, hasPagination, pageSize, safePage, visibleData],
  )

  const allVisibleSelected =
    visibleRowIds.length > 0 && visibleRowIds.every((id) => selectedSet.has(id))
  const someVisibleSelected =
    !allVisibleSelected && visibleRowIds.some((id) => selectedSet.has(id))

  const selectAllContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const input = selectAllContainerRef.current?.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )
    if (input) {
      input.indeterminate = someVisibleSelected
    }
  }, [someVisibleSelected])

  const handleToggleAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleRowIds)
      setCurrentSelectedIds(currentSelectedIds.filter((id) => !visibleSet.has(id)))
    } else {
      const nextSet = new Set(currentSelectedIds)
      for (const id of visibleRowIds) {
        nextSet.add(id)
      }
      setCurrentSelectedIds(Array.from(nextSet))
    }
  }

  const handleToggleRow = (rowId: string) => {
    if (selectedSet.has(rowId)) {
      setCurrentSelectedIds(currentSelectedIds.filter((id) => id !== rowId))
    } else {
      setCurrentSelectedIds([...currentSelectedIds, rowId])
    }
  }

  const rangeStart = sortedData.length === 0 ? 0 : (safePage - 1) * (pageSize ?? sortedData.length) + 1
  const rangeEnd = hasPagination
    ? Math.min(safePage * pageSize, sortedData.length)
    : sortedData.length

  if (!loading && sortedData.length === 0) {
    return (
      <Region className={cn('w-full', className)}>
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </Region>
    )
  }

  return (
    <Region className={cn('w-full', className)}>
      <Stack space={3}>
        {selectable && currentSelectedIds.length > 0 && batchActions ? (
          <Box
            paddingX={4}
            paddingY={2}
            background="muted"
            radius="md"
            border
            role="status"
            aria-live="polite"
          >
            <Inline space={3} align="center" className="justify-between">
              <Text variant="body-small" className="font-medium">
                {currentSelectedIds.length}{' '}
                {currentSelectedIds.length === 1 ? 'item selecionado' : 'itens selecionados'}
              </Text>
              <Inline space={2} align="center">
                {batchActions(currentSelectedIds)}
              </Inline>
            </Inline>
          </Box>
        ) : null}

        <Table
          variant={variant}
          density={density}
          striped={striped}
          regionLabel={regionLabel}
          aria-busy={loading || undefined}
        >
          {caption ? <Table.Caption>{caption}</Table.Caption> : null}
          <Table.Header sticky={stickyHeader}>
            <Table.Row>
              {selectable ? (
                <Table.Head className="w-12">
                  <Box ref={selectAllContainerRef}>
                    <Checkbox
                      checked={allVisibleSelected}
                      onChange={handleToggleAll}
                      disabled={loading || visibleRowIds.length === 0}
                      label={<Span className="sr-only">Selecionar todas as linhas</Span>}
                      className="w-fit [&_label]:min-h-6 [&_label]:gap-0"
                    />
                  </Box>
                </Table.Head>
              ) : null}
              {columns.map((column) => {
                const sortDirection: SortDirection | undefined = column.sortable
                  ? currentSort?.key === column.key
                    ? currentSort.direction
                    : 'none'
                  : undefined

                return (
                  <Table.Head
                    key={column.key}
                    align={column.align}
                    numeric={column.numeric}
                    sortDirection={sortDirection}
                    onSort={column.sortable ? () => handleSortToggle(column.key) : undefined}
                    style={column.width ? { width: column.width } : undefined}
                    className={cn(stickyHeaderClass(column.sticky), column.className)}
                  >
                    {column.header}
                  </Table.Head>
                )
              })}
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {loading
              ? Array.from({ length: loadingRows }, (_, rowIndex) => (
                  <Table.Row key={`skeleton-${rowIndex}`}>
                    {selectable ? (
                      <Table.Cell className="w-12">
                        <Skeleton width={20} height={20} />
                      </Table.Cell>
                    ) : null}
                    {columns.map((column) => (
                      <Table.Cell
                        key={`${column.key}-skeleton-${rowIndex}`}
                        align={column.align}
                        numeric={column.numeric}
                        className={cn(stickyCellClass(column.sticky), column.className)}
                      >
                        <Skeleton height={16} />
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))
              : visibleData.map((row, index) => {
                  const rowId = visibleRowIds[index]
                  const isSelected = selectable && selectedSet.has(rowId)

                  return (
                    <Table.Row key={rowId} selected={isSelected}>
                      {selectable ? (
                        <Table.Cell className="w-12">
                          <Checkbox
                            checked={isSelected}
                            onChange={() => handleToggleRow(rowId)}
                            label={
                              <Span className="sr-only">{`Selecionar linha ${rowId}`}</Span>
                            }
                            className="w-fit [&_label]:min-h-6 [&_label]:gap-0"
                          />
                        </Table.Cell>
                      ) : null}
                      {columns.map((column) => {
                        const content = column.cell
                          ? column.cell(row, index)
                          : (getRawCellValue(row, column.key) as ReactNode)

                        return (
                          <Table.Cell
                            key={column.key}
                            align={column.align}
                            numeric={column.numeric}
                            className={cn(stickyCellClass(column.sticky), column.className)}
                          >
                            {content}
                          </Table.Cell>
                        )
                      })}
                    </Table.Row>
                  )
                })}
          </Table.Body>
        </Table>

        {!loading && hasPagination && totalPages > 1 ? (
          <Inline space={3} align="center" className="justify-between">
            <Text variant="body-small" color="muted">
              Mostrando {rangeStart}–{rangeEnd} de {sortedData.length}
            </Text>
            <Pagination
              totalPages={totalPages}
              page={safePage}
              onPageChange={setCurrentPage}
              label={paginationLabel}
            />
          </Inline>
        ) : null}
      </Stack>
    </Region>
  )
}
