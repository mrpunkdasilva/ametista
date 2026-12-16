import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { Box } from '../../primitives'

export interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 2 | 3 | 4
}

const columnClasses = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const

function BentoGridRoot({ columns = 3, className, children, ...props }: BentoGridProps) {
  return (
    <Box className={cn('grid gap-4 sm:gap-6', columnClasses[columns], className)} {...props}>
      {children}
    </Box>
  )
}

export interface BentoGridItemProps extends HTMLAttributes<HTMLDivElement> {
  colSpan?: 1 | 2 | 3
  rowSpan?: 1 | 2
}

const colSpanClasses = {
  1: '',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
} as const

const rowSpanClasses = {
  1: '',
  2: 'md:row-span-2',
} as const

function BentoGridItem({
  colSpan = 1,
  rowSpan = 1,
  className,
  children,
  ...props
}: BentoGridItemProps) {
  return (
    <Box
      className={cn(
        'flex flex-col justify-between rounded-am-lg border border-am-border bg-am-surface p-6 text-am-foreground shadow-am-sm',
        colSpanClasses[colSpan],
        rowSpanClasses[rowSpan],
        className,
      )}
      {...props}
    >
      {children}
    </Box>
  )
}

/**
 * Modular Bento-style grid layout with configurable column and row spans.
 */
export const BentoGrid = Object.assign(BentoGridRoot, {
  Item: BentoGridItem,
})
