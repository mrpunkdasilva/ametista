import type { ReactElement, ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Tooltip } from '../tooltip/tooltip'

export interface NavRailItem {
  /** Unique identifier for the navigation item. */
  id: string
  /** Human-readable destination label (used for `aria-label` and tooltip fallback). */
  label: string
  /** Icon element rendered inside the rail item. */
  icon: ReactNode
  /** Optional navigation URL; renders an `<a>` element when provided and enabled. */
  href?: string
  /** Optional click handler invoked when the item is activated. */
  onClick?: () => void
  /** Optional compact count or status badge shown on the item. */
  badge?: string | number
  /** Custom tooltip text (defaults to `label`). */
  tooltip?: string
  /** Disables interaction with this navigation item. */
  disabled?: boolean
}

export interface NavRailProps {
  /** Navigation items rendered vertically in the rail. */
  items: readonly NavRailItem[]
  /** Controlled active item id. */
  activeId?: string
  /** Initial active item id when uncontrolled. */
  defaultActiveId?: string
  /** Callback fired when a navigation item is selected. */
  onSelect?: (id: string) => void
  /** Accessible landmark label for the `<nav>` element. */
  label?: string
  /** Optional header slot rendered above the navigation list (e.g. brand mark). */
  header?: ReactNode
  /** Optional footer slot rendered at the bottom of the rail (e.g. settings or profile). */
  footer?: ReactNode
  /** Displays compact text labels underneath icons when enabled. */
  showLabels?: boolean
  /** Side on which item tooltips appear. */
  tooltipSide?: 'right' | 'left'
  /** Additional class names for the `<nav>` container. */
  className?: string
}

/**
 * Compact vertical navigation rail with accessible landmark semantics,
 * `aria-current="page"` active indicator, and hover/focus tooltips.
 */
export function NavRail({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  label = 'Primary navigation',
  header,
  footer,
  showLabels = false,
  tooltipSide = 'right',
  className,
}: NavRailProps) {
  const [currentActiveId, setCurrentActiveId] = useControllableState<string>({
    value: activeId,
    defaultValue: defaultActiveId ?? items.find((item) => !item.disabled)?.id ?? '',
    onChange: onSelect,
  })

  const handleItemActivate = (item: NavRailItem) => {
    if (item.disabled) return
    setCurrentActiveId(item.id)
    item.onClick?.()
  }

  return (
    <nav
      aria-label={label}
      className={cn(
        'flex shrink-0 flex-col items-center justify-between gap-4 border-r border-am-border bg-am-surface py-3 text-am-foreground',
        showLabels ? 'w-20 px-1.5' : 'w-16 px-2',
        className,
      )}
    >
      {header ? <div className="flex shrink-0 flex-col items-center">{header}</div> : null}

      <ul className="m-0 flex w-full flex-1 list-none flex-col items-center gap-1.5 p-0">
        {items.map((item) => {
          const isActive = item.id === currentActiveId
          const accessibleLabel =
            item.badge !== undefined ? `${item.label} (${item.badge})` : item.label

          const itemClassName = cn(
            'group relative flex items-center justify-center rounded-am-md transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
            showLabels
              ? 'min-h-12 w-full flex-col gap-1 px-1 py-1.5 text-[11px] leading-tight'
              : 'size-11',
            isActive
              ? 'bg-am-secondary font-semibold text-am-secondary-fg'
              : 'text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
            item.disabled && 'pointer-events-none cursor-not-allowed opacity-45',
          )

          const innerContent = (
            <>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-0.5 rounded-r-am-full bg-am-primary"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative inline-flex shrink-0 items-center justify-center"
              >
                {item.icon}
                {item.badge !== undefined ? (
                  <span className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-am-full bg-am-primary px-1 text-[10px] leading-4 font-semibold text-am-primary-fg tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              {showLabels ? (
                <span className="w-full truncate text-center">{item.label}</span>
              ) : null}
            </>
          )

          const control: ReactElement =
            item.href && !item.disabled ? (
              <a
                href={item.href}
                aria-label={showLabels ? undefined : accessibleLabel}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleItemActivate(item)}
                className={itemClassName}
              >
                {innerContent}
              </a>
            ) : (
              <button
                type="button"
                disabled={item.disabled}
                aria-label={showLabels ? undefined : accessibleLabel}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleItemActivate(item)}
                className={cn(itemClassName, !item.disabled && 'cursor-pointer')}
              >
                {innerContent}
              </button>
            )

          const showTooltip = !item.disabled && (!showLabels || Boolean(item.tooltip))

          return (
            <li key={item.id} className={cn('flex justify-center', showLabels && 'w-full')}>
              {!showTooltip ? (
                control
              ) : (
                <Tooltip content={item.tooltip ?? item.label} side={tooltipSide}>
                  {control}
                </Tooltip>
              )}
            </li>
          )
        })}
      </ul>

      {footer ? <div className="flex shrink-0 flex-col items-center">{footer}</div> : null}
    </nav>
  )
}
