import { ChevronDown } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span, Stack, Text } from '../../primitives'

export interface SidebarNavigationItem {
  id: string
  label: ReactNode
  icon?: ReactNode
  href?: string
  active?: boolean
  badge?: ReactNode
  children?: readonly SidebarNavigationItem[]
  onClick?: () => void
}

export interface SidebarNavigationGroup {
  id: string
  title?: string
  items: readonly SidebarNavigationItem[]
}

export interface SidebarNavigationProps {
  groups: readonly SidebarNavigationGroup[]
  collapsed?: boolean
  label?: string
  className?: string
}

/**
 * Vertical sidebar navigation supporting grouped sections, collapsible submenus, badges, and collapsed icon-only mode.
 */
export function SidebarNavigation({
  groups,
  collapsed = false,
  label = 'Navegação lateral',
  className,
}: SidebarNavigationProps) {
  const [openMenus, setOpenMenus] = useState<ReadonlySet<string>>(() => new Set())

  const toggleSubmenu = (id: string) => {
    setOpenMenus((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const renderItem = (item: SidebarNavigationItem, depth = 0) => {
    const hasChildren = Boolean(item.children && item.children.length > 0)
    const isExpanded = openMenus.has(item.id)

    const baseClass = cn(
      'flex min-h-10 w-full items-center gap-3 rounded-am-md px-3 py-2 text-sm font-medium transition-colors',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
      item.active
        ? 'bg-am-secondary font-semibold text-am-secondary-fg'
        : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
      collapsed && 'justify-center px-2',
      depth > 0 && !collapsed && 'pl-9 text-xs',
    )

    if (hasChildren && !collapsed) {
      return (
        <ListItem key={item.id}>
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => toggleSubmenu(item.id)}
            className={cn(baseClass, 'cursor-pointer justify-between')}
          >
            <Span className="flex min-w-0 items-center gap-3">
              {item.icon ? <Span className="inline-flex shrink-0">{item.icon}</Span> : null}
              <Span className="truncate">{item.label}</Span>
            </Span>
            <ChevronDown
              aria-hidden="true"
              className={cn('size-4 shrink-0 transition-transform', isExpanded && 'rotate-180')}
            />
          </button>
          {isExpanded ? (
            <List className="mt-1 flex flex-col gap-1">
              {item.children!.map((child) => renderItem(child, depth + 1))}
            </List>
          ) : null}
        </ListItem>
      )
    }

    const content = (
      <>
        {item.icon ? <Span className="inline-flex shrink-0">{item.icon}</Span> : null}
        {!collapsed ? <Span className="min-w-0 flex-1 truncate">{item.label}</Span> : null}
        {!collapsed && item.badge ? (
          <Span className="inline-flex shrink-0">{item.badge}</Span>
        ) : null}
      </>
    )

    return (
      <ListItem key={item.id}>
        {item.href ? (
          <a
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            aria-label={collapsed && typeof item.label === 'string' ? item.label : undefined}
            onClick={item.onClick}
            className={baseClass}
          >
            {content}
          </a>
        ) : (
          <button
            type="button"
            aria-current={item.active ? 'page' : undefined}
            aria-label={collapsed && typeof item.label === 'string' ? item.label : undefined}
            onClick={item.onClick}
            className={cn(baseClass, 'cursor-pointer text-left')}
          >
            {content}
          </button>
        )}
      </ListItem>
    )
  }

  return (
    <Nav aria-label={label} className={cn('w-full', className)}>
      <Stack space={5}>
        {groups.map((group) => (
          <Stack key={group.id} space={1.5}>
            {group.title && !collapsed ? (
              <Text variant="eyebrow" color="muted" className="px-3 text-[11px] tracking-wider">
                {group.title}
              </Text>
            ) : null}
            <List className="flex flex-col gap-1">
              {group.items.map((item) => renderItem(item))}
            </List>
          </Stack>
        ))}
      </Stack>
    </Nav>
  )
}
