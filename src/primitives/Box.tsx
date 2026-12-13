import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'
import { spacing, type ResponsiveValue } from '../lib/responsive'

const backgrounds = {
  none: '',
  surface: 'bg-am-surface',
  muted: 'bg-am-surface-muted',
  primary: 'bg-am-primary text-am-primary-fg',
} as const

const radii = {
  none: '',
  sm: 'rounded-am-sm',
  md: 'rounded-am-md',
  lg: 'rounded-am-lg',
  full: 'rounded-am-full',
} as const

type BoxElement =
  'div' | 'section' | 'article' | 'main' | 'aside' | 'header' | 'footer' | 'nav' | 'span'

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  as?: BoxElement
  padding?: ResponsiveValue<number>
  paddingX?: ResponsiveValue<number>
  paddingY?: ResponsiveValue<number>
  background?: keyof typeof backgrounds
  radius?: keyof typeof radii
  border?: boolean
}

export function Box({
  as: Component = 'div',
  padding,
  paddingX,
  paddingY,
  background = 'none',
  radius = 'none',
  border = false,
  className,
  children,
  ...props
}: BoxProps) {
  return (
    <Component
      className={cn(
        padding && spacing(padding, 'p'),
        paddingX && spacing(paddingX, 'px'),
        paddingY && spacing(paddingY, 'py'),
        backgrounds[background],
        radii[radius],
        border && 'border border-am-border',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
