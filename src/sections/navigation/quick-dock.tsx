import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span } from '../../primitives'

export interface QuickDockItem {
  id: string
  label: string
  icon: ReactNode
  active?: boolean
  badge?: ReactNode
  onClick?: () => void
}

export interface QuickDockProps {
  items: readonly QuickDockItem[]
  label?: string
  className?: string
}

/**
 * Floating pill dock with icon shortcuts, active indicator dot, and badges.
 */
export function QuickDock({
  items,
  label = 'Atalhos rápidos',
  className,
}: QuickDockProps) {
  return (
    <Nav
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-2 rounded-am-full border border-am-border bg-am-surface/95 p-2 shadow-am-md backdrop-blur-sm',
        className,
      )}
    >
      <List className="flex items-center gap-1.5">
        {items.map((item) => (
          <ListItem key={item.id}>
            <button
              type="button"
              aria-label={item.label}
              aria-current={item.active ? 'page' : undefined}
              onClick={item.onClick}
              className={cn(
                'relative inline-flex size-11 cursor-pointer items-center justify-center rounded-am-full transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                item.active
                  ? 'bg-am-primary text-am-primary-fg shadow-am-sm'
                  : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
              )}
            >
              {item.icon}
              {item.badge ? (
                <Span className="absolute -top-1 -right-1 inline-flex">{item.badge}</Span>
              ) : null}
              {item.active ? (
                <Span
                  aria-hidden="true"
                  className="absolute -bottom-1 size-1.5 rounded-am-full bg-am-primary"
                />
              ) : null}
            </button>
          </ListItem>
        ))}
      </List>
    </Nav>
  )
}
