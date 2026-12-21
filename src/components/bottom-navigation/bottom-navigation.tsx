import { cva, type VariantProps } from 'class-variance-authority'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

const bottomNavVariants = cva(
  'w-full border-t border-am-border bg-am-surface text-am-foreground pb-[env(safe-area-inset-bottom)] shadow-am-sm',
  {
    variants: {
      position: {
        fixed: 'fixed inset-x-0 bottom-0 z-40',
        sticky: 'sticky bottom-0 z-40',
        static: 'relative',
      },
    },
    defaultVariants: {
      position: 'fixed',
    },
  },
)

export interface BottomNavigationItem {
  /** Unique identifier for the navigation destination. */
  id: string
  /** Human-readable destination label. */
  label: string
  /** Icon rendered in the default state. */
  icon: ReactNode
  /** Optional icon rendered when the item is active. */
  activeIcon?: ReactNode
  /** Optional URL; renders an anchor element when provided. */
  href?: string
  /** Optional badge count or short status string displayed on the icon. */
  badge?: string | number
  /** Disables interaction for this destination. */
  disabled?: boolean
  /** Optional per-item click handler. */
  onClick?: () => void
}

export interface BottomNavigationProps extends VariantProps<typeof bottomNavVariants> {
  /** Navigation destinations rendered across the bottom bar. */
  items: readonly BottomNavigationItem[]
  /** Controlled active item ID. */
  activeId?: string
  /** Initial active item ID when uncontrolled. */
  defaultActiveId?: string
  /** Callback fired when the active destination changes. */
  onValueChange?: (id: string, item: BottomNavigationItem) => void
  /** Accessible landmark label for the navigation bar. */
  label?: string
  /** Displays text labels beneath each icon. */
  showLabels?: boolean
  className?: string
}

/**
 * Mobile-friendly bottom navigation bar with `aria-current="page"`,
 * safe-area padding, and 48px+ touch targets.
 */
export function BottomNavigation({
  items,
  activeId,
  defaultActiveId,
  onValueChange,
  label = 'Bottom navigation',
  position = 'fixed',
  showLabels = true,
  className,
}: BottomNavigationProps) {
  const [internalActiveId, setInternalActiveId] = useState<string | undefined>(
    defaultActiveId ?? items[0]?.id,
  )

  if (items.length === 0) return null

  const currentActiveId = activeId !== undefined ? activeId : internalActiveId

  const handleSelect = (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    item: BottomNavigationItem,
  ) => {
    if (item.disabled) {
      event.preventDefault()
      return
    }
    if (activeId === undefined) {
      setInternalActiveId(item.id)
    }
    item.onClick?.()
    onValueChange?.(item.id, item)
  }

  return (
    <nav aria-label={label} className={cn(bottomNavVariants({ position }), className)}>
      <ul className="m-0 mx-auto flex max-w-2xl list-none items-stretch justify-around p-0">
        {items.map((item) => {
          const isActive = item.id === currentActiveId
          const hasBadge = item.badge !== undefined && item.badge !== ''
          const accessibleLabel = !showLabels
            ? hasBadge
              ? `${item.label} (${item.badge})`
              : item.label
            : undefined

          const sharedClassName = cn(
            'relative flex min-h-14 min-w-12 flex-1 flex-col items-center justify-center gap-1 px-2 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-am-focus',
            item.disabled
              ? 'cursor-not-allowed opacity-45'
              : 'cursor-pointer hover:bg-am-surface-muted',
            isActive ? 'font-semibold text-am-foreground' : 'font-medium text-am-muted',
          )

          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-0 h-0.5 w-8 rounded-am-full transition-opacity',
                  isActive ? 'bg-am-primary opacity-100' : 'opacity-0',
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  'relative inline-flex h-7 w-12 items-center justify-center rounded-am-full transition-colors',
                  isActive ? 'bg-am-secondary text-am-secondary-fg' : 'text-current',
                )}
              >
                {isActive && item.activeIcon ? item.activeIcon : item.icon}
                {hasBadge ? (
                  <span className="absolute -top-0.5 right-1.5 inline-flex min-h-4 min-w-4 items-center justify-center rounded-am-full bg-am-primary px-1 text-[10px] leading-none font-bold text-am-primary-fg">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              {showLabels ? (
                <span className="max-w-full truncate leading-tight">{item.label}</span>
              ) : null}
              {showLabels && hasBadge ? <VisuallyHidden> ({item.badge})</VisuallyHidden> : null}
            </>
          )

          return (
            <li key={item.id} className="flex min-w-0 flex-1">
              {item.href && !item.disabled ? (
                <a
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={accessibleLabel}
                  onClick={(event) => handleSelect(event, item)}
                  className={cn(sharedClassName, 'no-underline')}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={accessibleLabel}
                  onClick={(event) => handleSelect(event, item)}
                  className={sharedClassName}
                >
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
