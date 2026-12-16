import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { responsive, spacing, type ResponsiveValue } from '../../lib/responsive'

const directions = {
  row: 'flex-row',
  column: 'flex-col',
} as const

const alignments = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
} as const

const distributions = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
} as const

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  space?: ResponsiveValue<number>
  direction?: ResponsiveValue<keyof typeof directions>
  align?: keyof typeof alignments
  justify?: keyof typeof distributions
  wrap?: boolean
}

export function Stack({
  space = 2,
  direction = 'column',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className,
  children,
  ...props
}: StackProps) {
  return (
    <div
      className={cn(
        'flex',
        responsive(direction, (value) => directions[value]),
        spacing(space, 'gap'),
        alignments[align],
        distributions[justify],
        wrap && 'flex-wrap',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
