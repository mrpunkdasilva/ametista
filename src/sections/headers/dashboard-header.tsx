import { PanelLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { IconButton } from '../../components/icon-button/icon-button'
import { Box, LandmarkHeader, Span, Stack } from '../../primitives'

export interface DashboardHeaderProps {
  brand?: ReactNode
  title?: ReactNode
  search?: ReactNode
  actions?: ReactNode
  notifications?: ReactNode
  userMenu?: ReactNode
  onToggleSidebar?: () => void
  sticky?: boolean
  className?: string
}

/**
 * Application/dashboard top bar with sidebar toggle, search, notifications slot, and user menu.
 */
export function DashboardHeader({
  brand,
  title,
  search,
  actions,
  notifications,
  userMenu,
  onToggleSidebar,
  sticky = false,
  className,
}: DashboardHeaderProps) {
  return (
    <LandmarkHeader
      className={cn(
        'w-full border-b border-am-border bg-am-surface text-am-foreground',
        sticky && 'sticky top-0 z-40',
        className,
      )}
    >
      <Box className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6">
        <Stack direction="row" align="center" space={3} className="shrink-0">
          {onToggleSidebar ? (
            <IconButton
              label="Alternar barra lateral"
              variant="tertiary"
              onClick={onToggleSidebar}
              icon={<PanelLeft aria-hidden="true" className="size-5" />}
            />
          ) : null}
          {brand}
          {title ? (
            <Span
              className="hidden whitespace-nowrap border-l border-am-border pl-3 text-sm font-semibold text-am-muted sm:inline-block"
            >
              {title}
            </Span>
          ) : null}
        </Stack>

        {search ? (
          <Box className="hidden w-full max-w-md flex-1 md:flex md:items-center">{search}</Box>
        ) : null}

        <Box className="flex shrink-0 items-center gap-2 sm:gap-3">
          {actions}
          {notifications}
          {userMenu}
        </Box>
      </Box>
    </LandmarkHeader>
  )
}
