import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Aside, Box, Main } from '../../primitives'

export interface PageShellProps {
  header?: ReactNode
  sidebar?: ReactNode
  aside?: ReactNode
  footer?: ReactNode
  bottomNav?: ReactNode
  children: ReactNode
  maxWidth?: 'md' | 'lg' | 'xl' | 'full'
  className?: string
  mainClassName?: string
}

const maxWidthClasses = {
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
} as const

/**
 * Full-page layout shell composing header, optional sidebar/aside, main content, footer, and bottom navigation.
 */
export function PageShell({
  header,
  sidebar,
  aside,
  footer,
  bottomNav,
  children,
  maxWidth = 'lg',
  className,
  mainClassName,
}: PageShellProps) {
  return (
    <Box className={cn('flex min-h-dvh flex-col bg-am-background text-am-foreground', className)}>
      {header}
      <Box
        className={cn(
          'mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8',
          maxWidthClasses[maxWidth],
        )}
      >
        {sidebar ? (
          <Aside className="w-full shrink-0 lg:w-64">
            {sidebar}
          </Aside>
        ) : null}
        <Main className={cn('min-w-0 flex-1', mainClassName)}>
          {children}
        </Main>
        {aside ? (
          <Aside className="w-full shrink-0 lg:w-72">
            {aside}
          </Aside>
        ) : null}
      </Box>
      {footer}
      {bottomNav}
    </Box>
  )
}
