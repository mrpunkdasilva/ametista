import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

const alignments = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
} as const

export interface InlineProps extends HTMLAttributes<HTMLDivElement> {
  space?: ResponsiveValue<number>
  verticalSpace?: ResponsiveValue<number>
  align?: keyof typeof alignments
  wrap?: boolean
}

export function Inline({
  space = 2,
  verticalSpace,
  align = 'center',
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
        wrap && 'flex-wrap',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
