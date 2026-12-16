import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

const maxWidths = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-[1200px]',
  full: 'max-w-none',
} as const

type ContainerElement = 'div' | 'section' | 'main' | 'article' | 'header' | 'footer'

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ContainerElement
  maxWidth?: keyof typeof maxWidths
  paddingX?: ResponsiveValue<number>
  center?: boolean
}

/**
 * Centered structural container with consistent horizontal padding and max-width presets.
 */
export function Container({
  as: Component = 'div',
  maxWidth = 'xl',
  paddingX = { mobile: 4, tablet: 6, desktop: 8 },
  center = true,
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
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
    </Component>
  )
}
