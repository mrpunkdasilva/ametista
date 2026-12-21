import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { Breakpoint, ResponsiveValue } from '../../lib/responsive'

export type GridLayoutColumns = 1 | 2 | 3 | 4 | 5 | 6 | 12
export type GridLayoutGap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12
export type GridLayoutColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 12 | 'full'
export type GridLayoutRowSpan = 1 | 2 | 3 | 4

const columnsByBreakpoint: Record<Breakpoint, Record<GridLayoutColumns, string>> = {
  mobile: {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    12: 'grid-cols-12',
  },
  tablet: {
    1: 'md:grid-cols-1',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
    5: 'md:grid-cols-5',
    6: 'md:grid-cols-6',
    12: 'md:grid-cols-12',
  },
  desktop: {
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-5',
    6: 'lg:grid-cols-6',
    12: 'lg:grid-cols-12',
  },
}

const gapByBreakpoint: Record<Breakpoint, Record<GridLayoutGap, string>> = {
  mobile: {
    0: 'gap-0',
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
    10: 'gap-10',
    12: 'gap-12',
  },
  tablet: {
    0: 'md:gap-0',
    1: 'md:gap-1',
    2: 'md:gap-2',
    3: 'md:gap-3',
    4: 'md:gap-4',
    5: 'md:gap-5',
    6: 'md:gap-6',
    8: 'md:gap-8',
    10: 'md:gap-10',
    12: 'md:gap-12',
  },
  desktop: {
    0: 'lg:gap-0',
    1: 'lg:gap-1',
    2: 'lg:gap-2',
    3: 'lg:gap-3',
    4: 'lg:gap-4',
    5: 'lg:gap-5',
    6: 'lg:gap-6',
    8: 'lg:gap-8',
    10: 'lg:gap-10',
    12: 'lg:gap-12',
  },
}

const colSpanByBreakpoint: Record<Breakpoint, Record<GridLayoutColSpan, string>> = {
  mobile: {
    1: 'col-span-1',
    2: 'col-span-2',
    3: 'col-span-3',
    4: 'col-span-4',
    5: 'col-span-5',
    6: 'col-span-6',
    12: 'col-span-12',
    full: 'col-span-full',
  },
  tablet: {
    1: 'md:col-span-1',
    2: 'md:col-span-2',
    3: 'md:col-span-3',
    4: 'md:col-span-4',
    5: 'md:col-span-5',
    6: 'md:col-span-6',
    12: 'md:col-span-12',
    full: 'md:col-span-full',
  },
  desktop: {
    1: 'lg:col-span-1',
    2: 'lg:col-span-2',
    3: 'lg:col-span-3',
    4: 'lg:col-span-4',
    5: 'lg:col-span-5',
    6: 'lg:col-span-6',
    12: 'lg:col-span-12',
    full: 'lg:col-span-full',
  },
}

const rowSpanMap: Record<GridLayoutRowSpan, string> = {
  1: 'row-span-1',
  2: 'row-span-2',
  3: 'row-span-3',
  4: 'row-span-4',
}

const alignMap = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const

const justifyMap = {
  start: 'justify-items-start',
  center: 'justify-items-center',
  end: 'justify-items-end',
  stretch: 'justify-items-stretch',
} as const

const flowMap = {
  row: 'grid-flow-row',
  col: 'grid-flow-col',
  dense: 'grid-flow-dense',
  'row-dense': 'grid-flow-row-dense',
  'col-dense': 'grid-flow-col-dense',
} as const

function resolveResponsiveMap<T extends string | number>(
  value: ResponsiveValue<T> | undefined,
  lookup: Record<Breakpoint, Record<T, string>>,
): string {
  if (value === undefined) return ''
  if (typeof value !== 'object' || value === null) {
    return lookup.mobile[value]
  }
  return (Object.entries(value) as Array<[Breakpoint, T | undefined]>)
    .filter((entry): entry is [Breakpoint, T] => entry[1] !== undefined)
    .map(([breakpoint, item]) => lookup[breakpoint][item])
    .join(' ')
}

export interface GridLayoutProps extends HTMLAttributes<HTMLElement> {
  /** Semantic HTML element rendered by the grid container. Defaults to `'div'`. */
  as?: 'div' | 'section' | 'ul' | 'ol'
  /** Responsive column count across mobile, tablet (`md`), and desktop (`lg`). */
  columns?: ResponsiveValue<GridLayoutColumns>
  /** Intrinsic minimum track width using CSS `auto-fit` (`minmax(min(100%, width), 1fr)`). Overrides `columns` when set. */
  minItemWidth?: string
  /** Responsive spacing token (`4px` base unit) applied between grid tracks. Defaults to `4`. */
  gap?: ResponsiveValue<GridLayoutGap>
  /** Vertical alignment of grid items within each cell. */
  align?: keyof typeof alignMap
  /** Horizontal alignment of grid items within each cell. */
  justify?: keyof typeof justifyMap
  /** CSS Grid auto-placement algorithm (`grid-auto-flow`). */
  flow?: keyof typeof flowMap
}

export interface GridLayoutItemProps extends HTMLAttributes<HTMLElement> {
  /** Semantic HTML element rendered by the grid item. Defaults to `'div'`. */
  as?: 'div' | 'li' | 'article' | 'section'
  /** Responsive column span across mobile, tablet (`md`), and desktop (`lg`). */
  colSpan?: ResponsiveValue<GridLayoutColSpan>
  /** Number of rows spanned by the item. */
  rowSpan?: GridLayoutRowSpan
}

/**
 * Responsive CSS Grid layout wrapper supporting per-breakpoint columns, intrinsic `auto-fit` tracks,
 * semantic list/section elements, and explicit column/row spanning via `GridLayout.Item`.
 */
const GridLayoutRoot = forwardRef<HTMLElement, GridLayoutProps>(function GridLayout(
  {
    as: Component = 'div',
    columns = { mobile: 1, tablet: 2, desktop: 3 },
    minItemWidth,
    gap = 4,
    align = 'stretch',
    justify = 'stretch',
    flow = 'row',
    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const isList = Component === 'ul' || Component === 'ol'

  const mergedStyle: CSSProperties | undefined = minItemWidth
    ? {
        gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minItemWidth}), 1fr))`,
        ...style,
      }
    : style

  return (
    <Component
      ref={ref as never}
      style={mergedStyle}
      className={cn(
        'grid w-full',
        isList && 'm-0 list-none p-0',
        !minItemWidth && resolveResponsiveMap(columns, columnsByBreakpoint),
        resolveResponsiveMap(gap, gapByBreakpoint),
        alignMap[align],
        justifyMap[justify],
        flowMap[flow],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
})

/** Grid cell wrapper supporting responsive column and row spans. */
export const GridLayoutItem = forwardRef<HTMLElement, GridLayoutItemProps>(function GridLayoutItem(
  { as: Component = 'div', colSpan, rowSpan, className, children, ...props },
  ref,
) {
  return (
    <Component
      ref={ref as never}
      className={cn(
        'min-w-0',
        resolveResponsiveMap(colSpan, colSpanByBreakpoint),
        rowSpan && rowSpanMap[rowSpan],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
})

export const GridLayout = Object.assign(GridLayoutRoot, {
  Item: GridLayoutItem,
})
