import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span } from '../../primitives'

export interface FilterNavigationItem {
  id: string
  label: ReactNode
  count?: number
  icon?: ReactNode
  active?: boolean
  onClick?: () => void
}

export interface FilterNavigationProps {
  items: readonly FilterNavigationItem[]
  label?: string
  className?: string
}

/**
 * Horizontal scrollable category filter navigation bar with item counters.
 */
export function FilterNavigation({
  items,
  label = 'Categorias',
  className,
}: FilterNavigationProps) {
  return (
    <Nav aria-label={label} className={cn('w-full', className)}>
      <List className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <ListItem key={item.id} className="shrink-0">
            <button
              type="button"
              aria-pressed={item.active}
              onClick={item.onClick}
              className={cn(
                'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-am-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                item.active
                  ? 'border-am-primary bg-am-primary text-am-primary-fg'
                  : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
              )}
            >
              {item.icon ? <Span className="inline-flex shrink-0">{item.icon}</Span> : null}
              <Span>{item.label}</Span>
              {item.count !== undefined ? (
                <Span
                  className={cn(
                    'rounded-am-full px-1.5 py-0.5 text-[11px] font-semibold',
                    item.active
                      ? 'bg-white/20 text-am-primary-fg'
                      : 'bg-am-surface-muted text-am-muted',
                  )}
                >
                  {item.count}
                </Span>
              ) : null}
            </button>
          </ListItem>
        ))}
      </List>
    </Nav>
  )
}
