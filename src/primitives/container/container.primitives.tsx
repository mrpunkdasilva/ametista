import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

const maxWidths = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-[1200px]',
  full: 'max-w-none',
} as const

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  maxWidth?: keyof typeof maxWidths
  paddingX?: ResponsiveValue<number>
  center?: boolean
}

/** Centered structural `<div>` container with consistent horizontal padding and max-width presets. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  {
    maxWidth = 'xl',
    paddingX = { mobile: 4, tablet: 6, desktop: 8 },
    center = true,
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'w-full',
        center && 'mx-auto',
        maxWidths[maxWidth],
        spacing(paddingX, 'px'),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
})
