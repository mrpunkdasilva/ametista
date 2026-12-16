import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { DescriptionDetails, DescriptionList, DescriptionTerm, Stack } from '../../primitives'

export interface KeyValueItem {
  label: string
  value: ReactNode
}

export interface KeyValueListProps {
  /** Ordered list of label/value pairs. */
  items: readonly KeyValueItem[]
  /** Number of responsive columns on wider screens. */
  columns?: 1 | 2 | 3
  /** Optional accessible label for the definition list. */
  label?: string
  /** Additional container classes. */
  className?: string
}

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
} as const

/**
 * Semantic key-value definition list for structured record metadata and summaries.
 */
export function KeyValueList({
  items,
  columns = 1,
  label,
  className,
}: KeyValueListProps) {
  return (
    <DescriptionList
      aria-label={label}
      className={cn(
        'grid gap-4 rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm',
        columnClasses[columns],
        className,
      )}
    >
      {items.map((item, index) => (
        <Stack
          key={`${item.label}-${index}`}
          space={1}
          className="border-b border-am-border/60 pb-3 last:border-b-0 last:pb-0 sm:border-b-0 sm:pb-0"
        >
          <DescriptionTerm className="text-xs leading-4 font-medium text-am-muted">
            {item.label}
          </DescriptionTerm>
          <DescriptionDetails className="text-sm leading-5 font-medium text-am-foreground">
            {item.value}
          </DescriptionDetails>
        </Stack>
      ))}
    </DescriptionList>
  )
}
