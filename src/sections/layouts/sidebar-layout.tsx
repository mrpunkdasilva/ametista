import { Menu as MenuIcon, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '../../components/button/button'
import { Drawer } from '../../components/drawer/drawer'
import { cn } from '../../lib/cn'
import { Aside, Box, LandmarkHeader, List, ListItem, Main, Nav, Span } from '../../primitives'

export interface SidebarNavItem {
  id: string
  label: string
  icon?: ReactNode
  href?: string
  active?: boolean
  badge?: ReactNode
  onClick?: () => void
}

export interface SidebarLayoutProps {
  brand?: ReactNode
  items: readonly SidebarNavItem[]
  collapsible?: boolean
  defaultCollapsed?: boolean
  footer?: ReactNode
  header?: ReactNode
  children: ReactNode
  navLabel?: string
  className?: string
}

function SidebarNavList({
  items,
  collapsed,
  onNavigate,
}: {
  items: readonly SidebarNavItem[]
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <List className="flex flex-col gap-1">
      {items.map((item) => {
        const sharedClassName = cn(
          'flex min-h-10 w-full items-center gap-3 rounded-am-md px-3 py-2 text-sm font-medium transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          item.active
            ? 'bg-am-secondary text-am-secondary-fg font-semibold'
            : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
          collapsed && 'justify-center px-2',
        )

        const content = (
          <>
            {item.icon ? (
              <Span aria-hidden="true" className="shrink-0">
                {item.icon}
              </Span>
            ) : null}
            {!collapsed ? (
              <Span className="min-w-0 flex-1 truncate text-left">
                {item.label}
              </Span>
            ) : null}
            {!collapsed && item.badge ? (
              <Span className="shrink-0">
                {item.badge}
              </Span>
            ) : null}
          </>
        )

        return (
          <ListItem key={item.id}>
            {item.href ? (
              <a
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  item.onClick?.()
                  onNavigate?.()
                }}
                className={sharedClassName}
              >
                {content}
              </a>
            ) : (
              <button
                type="button"
                aria-current={item.active ? 'page' : undefined}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  item.onClick?.()
                  onNavigate?.()
                }}
                className={sharedClassName}
              >
                {content}
              </button>
            )}
          </ListItem>
        )
      })}
    </List>
  )
}

/**
 * Application shell with a desktop collapsible sidebar (supporting icon-only mode) and mobile drawer navigation.
 */
export function SidebarLayout({
  brand,
  items,
  collapsible = true,
  defaultCollapsed = false,
  footer,
  header,
  children,
  navLabel = 'Navegação lateral',
  className,
}: SidebarLayoutProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <Box className={cn('flex min-h-dvh bg-am-background text-am-foreground', className)}>
      <Aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-am-border bg-am-surface transition-[width] duration-200 lg:flex',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        <Box
          className={cn(
            'flex h-16 items-center border-b border-am-border px-3',
            collapsed ? 'justify-center' : 'justify-between gap-2 px-4',
          )}
        >
          {!collapsed && brand ? <Box className="min-w-0 truncate">{brand}</Box> : null}
          {collapsible ? (
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
              onClick={() => setCollapsed((prev) => !prev)}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="size-5" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="size-5" />
              )}
            </button>
          ) : null}
        </Box>

        <Nav aria-label={navLabel} className="flex-1 overflow-y-auto p-2.5">
          <SidebarNavList items={items} collapsed={collapsed} />
        </Nav>

        {footer && !collapsed ? (
          <Box className="border-t border-am-border p-3">{footer}</Box>
        ) : null}
      </Aside>

      <Box className="flex min-w-0 flex-1 flex-col">
        <LandmarkHeader
          className="flex h-16 items-center justify-between gap-3 border-b border-am-border bg-am-surface px-4 lg:px-6"
        >
          <Box className="flex items-center gap-3 lg:hidden">
            <Drawer
              title="Navegação"
              side="right"
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              trigger={
                <Button
                  variant="tertiary"
                  size="sm"
                  aria-label="Abrir menu lateral"
                  startIcon={<MenuIcon aria-hidden="true" className="size-4" />}
                >
                  Menu
                </Button>
              }
              footer={footer}
            >
              <Nav aria-label={navLabel}>
                <SidebarNavList
                  items={items}
                  collapsed={false}
                  onNavigate={() => setMobileOpen(false)}
                />
              </Nav>
            </Drawer>
            {brand ? <Box className="min-w-0 truncate">{brand}</Box> : null}
          </Box>

          {header ? (
            <Box className="flex min-w-0 flex-1 items-center justify-end gap-3">{header}</Box>
          ) : null}
        </LandmarkHeader>

        <Main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </Main>
      </Box>
    </Box>
  )
}
