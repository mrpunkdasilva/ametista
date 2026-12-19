import type { MouseEvent, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { List, ListItem, Nav, Span, VisuallyHidden } from '../../primitives'

export interface BottomNavigationItem {
  id: string
  label: ReactNode
  icon: ReactNode
  href?: string
  active?: boolean
  badge?: ReactNode
  disabled?: boolean
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
}

export interface BottomNavigationProps {
  items: readonly BottomNavigationItem[]
  /** Accessible label for the navigation landmark. */
  label?: string
  /** Visual style of the bottom bar. */
  variant?: 'default' | 'floating' | 'minimal'
  /** Controls whether labels are always visible or only on the active item. */
  showLabels?: 'always' | 'active'
  /** Fixes the bar to the bottom of the viewport. */
  fixed?: boolean
  className?: string
}

/**
 * Mobile-first bottom navigation bar with icon, label, floating dock variant, and active-page indicator.
 */
export function BottomNavigation({
  items,
  label = 'Navegação inferior',
  variant = 'default',
  showLabels = 'always',
  fixed = false,
  className,
}: BottomNavigationProps) {
  return (
    <Nav
      aria-label={label}
      className={cn(
        'w-full bg-am-surface text-am-foreground',
        variant === 'default' && 'border-t border-am-border shadow-am-sm',
        variant === 'floating' &&
          'mx-auto max-w-md rounded-am-full border border-am-border px-2 shadow-am-md',
        variant === 'minimal' && 'border-t border-am-border',
        fixed &&
          (variant === 'floating'
            ? 'fixed inset-x-4 bottom-4 z-40'
            : 'fixed inset-x-0 bottom-0 z-40'),
        className,
      )}
    >
      <List className="mx-auto flex max-w-2xl items-stretch justify-around px-2 py-1">
        {items.map((item) => {
          const itemClassName = cn(
            'relative flex min-h-14 min-w-16 flex-1 flex-col items-center justify-center gap-1 rounded-am-md px-2 py-1.5 text-xs font-medium transition-colors',
            'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            item.active && 'text-am-primary font-semibold',
            item.disabled && 'pointer-events-none opacity-50',
          )

          const content = (
            <>
              <Span
                className={cn(
                  'relative inline-flex items-center justify-center rounded-am-full px-3 py-1 transition-colors',
                  item.active && 'bg-am-secondary text-am-secondary-fg',
                )}
              >
                {item.icon}
                {item.badge ? (
                  <Span className="absolute -top-1 -right-1 inline-flex">{item.badge}</Span>
                ) : null}
              </Span>
              {showLabels === 'always' || item.active ? (
                <Span className="truncate">{item.label}</Span>
              ) : (
                <VisuallyHidden>{item.label}</VisuallyHidden>
              )}
            </>
          )

          return (
            <ListItem key={item.id} className="flex flex-1">
              {item.href && !item.disabled ? (
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={item.onClick}
                  className={itemClassName}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={item.onClick}
                  className={cn(itemClassName, 'cursor-pointer disabled:cursor-not-allowed')}
                >
                  {content}
                </button>
              )}
            </ListItem>
          )
        })}
      </List>
    </Nav>
  )
}
