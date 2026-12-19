import { ChevronLeftIcon, ChevronRightIcon } from '../icon'
import { useState } from 'react'
import { cn } from '../../lib/cn'

export interface PaginationProps {
  totalPages: number
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  label?: string
  className?: string
}

function visiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  const candidates = [1, current - 1, current, current + 1, total].filter(
    (page) => page >= 1 && page <= total,
  )
  const unique = [...new Set(candidates)].sort((a, b) => a - b)
  const result: Array<number | 'ellipsis'> = []

  unique.forEach((page, index) => {
    if (index > 0 && page - unique[index - 1] > 1) result.push('ellipsis')
    result.push(page)
  })

  return result
}

export function Pagination({
  totalPages,
  page,
  defaultPage = 1,
  onPageChange,
  label = 'Paginação',
  className,
}: PaginationProps) {
  const [internalPage, setInternalPage] = useState(defaultPage)
  const current = page ?? internalPage

  const goTo = (next: number) => {
    if (next < 1 || next > totalPages || next === current) return
    if (page === undefined) setInternalPage(next)
    onPageChange?.(next)
  }

  return (
    <nav aria-label={label} className={cn('flex items-center gap-1', className)}>
      <button
        type="button"
        aria-label="Página anterior"
        disabled={current === 1}
        onClick={() => goTo(current - 1)}
        className="inline-flex size-9 items-center justify-center rounded-am-sm border border-am-border hover:bg-am-surface-muted disabled:opacity-40"
      >
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
      </button>
      <ul className="hidden items-center gap-1 sm:flex">
        {visiblePages(current, totalPages).map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className="px-2 text-am-muted">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === current ? 'page' : undefined}
                aria-label={`Página ${item}`}
                onClick={() => goTo(item)}
                className={cn(
                  'inline-flex size-9 items-center justify-center rounded-am-sm text-sm hover:bg-am-surface-muted',
                  item === current && 'bg-am-primary text-am-primary-fg hover:bg-am-primary',
                )}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>
      <span aria-live="polite" className="px-2 text-sm text-am-muted sm:hidden">
        {current} / {totalPages}
      </span>
      <button
        type="button"
        aria-label="Próxima página"
        disabled={current === totalPages}
        onClick={() => goTo(current + 1)}
        className="inline-flex size-9 items-center justify-center rounded-am-sm border border-am-border hover:bg-am-surface-muted disabled:opacity-40"
      >
        <ChevronRightIcon aria-hidden="true" className="size-4" />
      </button>
    </nav>
  )
}
