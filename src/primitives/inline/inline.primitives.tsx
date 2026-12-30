import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

const alignments = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
} as const

const justifications = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
} as const

export interface InlineProps extends HTMLAttributes<HTMLDivElement> {
  space?: ResponsiveValue<number>
  verticalSpace?: ResponsiveValue<number>
  align?: keyof typeof alignments
  justify?: keyof typeof justifications
  wrap?: boolean
}

export function Inline({
  space = 2,
  verticalSpace,
  align = 'center',
  justify,
  wrap = true,
  className,
  children,
  ...props
}: InlineProps) {
  return (
    <div
      className={cn(
        'flex flex-row',
        spacing(space, 'gap-x'),
        verticalSpace && spacing(verticalSpace, 'gap-y'),
        alignments[align],
        justify && justifications[justify],
        wrap && 'flex-wrap',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
