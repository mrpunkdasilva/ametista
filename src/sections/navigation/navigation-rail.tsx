import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span, Stack } from '../../primitives'

export interface NavigationRailItem {
  id: string
  label: string
  icon: ReactNode
  href?: string
  active?: boolean
  badge?: ReactNode
  onClick?: () => void
}

export interface NavigationRailProps {
  items: readonly NavigationRailItem[]
  header?: ReactNode
  footer?: ReactNode
  label?: string
  className?: string
}

/**
 * Compact vertical icon navigation rail for workspace and SaaS applications.
 */
export function NavigationRail({
  items,
  header,
  footer,
  label = 'Barra de navegação rápida',
  className,
}: NavigationRailProps) {
  return (
    <Nav
      aria-label={label}
      className={cn(
        'flex w-20 flex-col items-center justify-between gap-4 border-r border-am-border bg-am-surface py-4 text-am-foreground',
        className,
      )}
    >
      {header ? (
        <Stack space={2} align="center">
          {header}
        </Stack>
      ) : null}

      <List className="flex w-full flex-1 flex-col items-center gap-2 px-2">
        {items.map((item) => {
          const itemClass = cn(
            'relative flex w-full flex-col items-center gap-1 rounded-am-md px-1.5 py-2 text-[11px] font-medium transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            item.active
              ? 'bg-am-secondary font-semibold text-am-secondary-fg'
              : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
          )

          const content = (
            <>
              <Span className="relative inline-flex items-center justify-center">
                {item.icon}
                {item.badge ? (
                  <Span className="absolute -top-1.5 -right-2 inline-flex">{item.badge}</Span>
                ) : null}
              </Span>
              <Span className="max-w-full truncate">{item.label}</Span>
            </>
          )

          return (
            <ListItem key={item.id} className="w-full">
              {item.href ? (
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={item.onClick}
                  className={itemClass}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  aria-current={item.active ? 'page' : undefined}
                  onClick={item.onClick}
                  className={cn(itemClass, 'cursor-pointer')}
                >
                  {content}
                </button>
              )}
            </ListItem>
          )
        })}
      </List>

      {footer ? (
        <Stack space={2} align="center">
          {footer}
        </Stack>
      ) : null}
    </Nav>
  )
}
