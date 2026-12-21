import { cva, type VariantProps } from 'class-variance-authority'
import { Fragment, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Tooltip } from '../tooltip/tooltip'

export interface DockItem {
  /** Unique identifier for the dock action. */
  id: string
  /** Accessible label for the action (also used as the default tooltip content). */
  label: string
  /** Icon element rendered inside the action button. */
  icon: ReactNode
  /** Optional custom tooltip content; defaults to `label`. */
  tooltip?: ReactNode
  /** Click handler invoked when the action is activated. */
  onClick?: () => void
  /** Optional URL; renders an anchor element instead of a button when provided. */
  href?: string
  /** Marks the action as currently active or toggled on. */
  active?: boolean
  /** Disables interaction with this dock item. */
  disabled?: boolean
  /** Optional compact badge count or short status indicator. */
  badge?: string | number
  /** Renders a visual separator immediately before this item. */
  separatorBefore?: boolean
}

const dockVariants = cva(
  'inline-flex w-fit items-center gap-1 rounded-am-lg border border-am-border p-1.5',
  {
    variants: {
      variant: {
        surface: 'bg-am-surface shadow-am-sm',
        elevated: 'bg-am-surface shadow-am-md',
        muted: 'bg-am-surface-muted shadow-am-sm',
      },
      orientation: {
        horizontal: 'flex-row',
        vertical: 'flex-col',
      },
    },
    defaultVariants: {
      variant: 'elevated',
      orientation: 'horizontal',
    },
  },
)

const dockItemVariants = cva(
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-am-md transition-[transform,background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus focus-visible:ring-offset-2 focus-visible:ring-offset-am-surface motion-safe:hover:scale-105 motion-safe:active:scale-95 disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      size: {
        sm: 'size-8',
        md: 'size-10',
        lg: 'size-11',
      },
      active: {
        true: 'bg-am-secondary text-am-secondary-fg',
        false: 'bg-transparent text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
      },
    },
    defaultVariants: {
      size: 'md',
      active: false,
    },
  },
)

export interface DockProps extends VariantProps<typeof dockVariants> {
  /** Collection of icon actions rendered inside the dock. */
  items: readonly DockItem[]
  /** Accessible name for the toolbar container. */
  label?: string
  /** Target size of each dock item (all sizes meet WCAG 2.2 minimum target size). */
  size?: 'sm' | 'md' | 'lg'
  /** Preferred tooltip placement relative to dock items. */
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right'
  /** Additional CSS classes for the dock container. */
  className?: string
}

/**
 * Compact icon action dock with accessible tooltips and toolbar arrow-key navigation.
 * Uses compositor-only scale transitions and fixed target dimensions to prevent layout shift.
 */
export function Dock({
  items,
  label = 'Quick actions',
  orientation = 'horizontal',
  variant = 'elevated',
  size = 'md',
  tooltipSide,
  className,
}: DockProps) {
  const itemRefs = useRef<Map<string, HTMLElement | null>>(new Map())
  const resolvedOrientation = orientation ?? 'horizontal'
  const resolvedTooltipSide = tooltipSide ?? (resolvedOrientation === 'vertical' ? 'right' : 'top')

  const focusEnabledItemAt = (targetIndex: number, enabledItems: DockItem[]) => {
    const target = enabledItems[targetIndex]
    if (!target) return
    itemRefs.current.get(target.id)?.focus()
  }

  const handleToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabledItems = items.filter((item) => !item.disabled)
    if (enabledItems.length === 0) return

    const nextKey = resolvedOrientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    const prevKey = resolvedOrientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'

    if (
      event.key !== nextKey &&
      event.key !== prevKey &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }

    const activeElement = document.activeElement
    const currentIndex = enabledItems.findIndex(
      (item) => itemRefs.current.get(item.id) === activeElement,
    )
    if (currentIndex === -1) return

    event.preventDefault()

    if (event.key === 'Home') {
      focusEnabledItemAt(0, enabledItems)
      return
    }

    if (event.key === 'End') {
      focusEnabledItemAt(enabledItems.length - 1, enabledItems)
      return
    }

    const delta = event.key === nextKey ? 1 : -1
    const nextIndex = (currentIndex + delta + enabledItems.length) % enabledItems.length
    focusEnabledItemAt(nextIndex, enabledItems)
  }

  return (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation={resolvedOrientation}
      onKeyDown={handleToolbarKeyDown}
      className={cn(dockVariants({ variant, orientation: resolvedOrientation }), className)}
    >
      {items.map((item, index) => {
        const accessibleLabel =
          item.badge !== undefined ? `${item.label} (${item.badge})` : item.label

        const badgeNode =
          item.badge !== undefined ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -right-1 inline-flex min-w-4 items-center justify-center rounded-am-full bg-am-primary px-1 text-[10px] leading-4 font-semibold text-am-primary-fg"
            >
              {item.badge}
            </span>
          ) : null

        const triggerElement =
          item.href && !item.disabled ? (
            <a
              ref={(node) => {
                itemRefs.current.set(item.id, node)
              }}
              href={item.href}
              aria-label={accessibleLabel}
              aria-current={item.active ? 'page' : undefined}
              onClick={item.onClick}
              className={dockItemVariants({ size, active: Boolean(item.active) })}
            >
              <span aria-hidden="true" className="inline-flex items-center justify-center">
                {item.icon}
              </span>
              {badgeNode}
            </a>
          ) : (
            <button
              ref={(node) => {
                itemRefs.current.set(item.id, node)
              }}
              type="button"
              aria-label={accessibleLabel}
              aria-pressed={item.href ? undefined : item.active}
              disabled={item.disabled}
              onClick={item.onClick}
              className={dockItemVariants({ size, active: Boolean(item.active) })}
            >
              <span aria-hidden="true" className="inline-flex items-center justify-center">
                {item.icon}
              </span>
              {badgeNode}
            </button>
          )

        return (
          <Fragment key={item.id}>
            {item.separatorBefore && index > 0 ? (
              <span
                role="separator"
                aria-orientation={resolvedOrientation === 'horizontal' ? 'vertical' : 'horizontal'}
                className={cn(
                  'shrink-0 bg-am-border',
                  resolvedOrientation === 'horizontal' ? 'mx-0.5 h-5 w-px' : 'my-0.5 h-px w-5',
                )}
              />
            ) : null}
            <Tooltip content={item.tooltip ?? item.label} side={resolvedTooltipSide}>
              {triggerElement}
            </Tooltip>
          </Fragment>
        )
      })}
    </div>
  )
}
