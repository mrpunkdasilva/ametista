import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { spacing, type ResponsiveValue } from '../../lib/responsive'

export interface ResponsiveLayoutProps extends HTMLAttributes<HTMLDivElement> {
  width?: 'content' | 'full'
  padding?: ResponsiveValue<number>
}

export function ResponsiveLayout({
  width = 'content',
  padding = { mobile: 4, tablet: 6, desktop: 8 },
  className,
  children,
  ...props
}: ResponsiveLayoutProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full',
        width === 'content' ? 'max-w-[1200px]' : 'max-w-none',
        spacing(padding, 'px'),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
