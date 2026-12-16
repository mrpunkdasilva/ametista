import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { responsive, spacing, type ResponsiveValue } from '../../lib/responsive'

const columns = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  6: 'grid-cols-6',
  12: 'grid-cols-12',
} as const

export type GridColumns = keyof typeof columns

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: ResponsiveValue<GridColumns>
  space?: ResponsiveValue<number>
}

export function Grid({
  columns: columnCount = { mobile: 1, tablet: 2, desktop: 3 },
  space = 4,
  className,
  children,
  ...props
}: GridProps) {
  return (
    <div
      className={cn(
        'grid',
        responsive(columnCount, (value) => columns[value]),
        spacing(space, 'gap'),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
