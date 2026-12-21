import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn'
import { buttonVariants } from '../button/button'
import { MoreHorizontalIcon } from '../icon'
import { Menu, type MenuItemData } from '../menu/menu'

export interface OverflowMenuItem {
  /** Unique identifier for the toolbar action. */
  id: string
  /** Visible and accessible label for the action. */
  label: string
  /** Optional leading icon rendered inside the toolbar button and overflow menu. */
  icon?: ReactNode
  /** Callback invoked when the action is triggered. */
  onSelect: () => void
  /** Disables the action in both inline and overflow states. */
  disabled?: boolean
  /** Applies destructive styling when rendered inside the overflow menu. */
  danger?: boolean
  /** Visual button style when rendered inline on the toolbar. */
  variant?: 'primary' | 'secondary' | 'tertiary'
  /** Forces this action to always live inside the overflow menu regardless of width. */
  alwaysOverflow?: boolean
  /** Renders a divider above this item inside the overflow menu. */
  separatorBefore?: boolean
}

export interface OverflowMenuProps {
  /** Ordered list of toolbar actions. */
  items: readonly OverflowMenuItem[]
  /** Optional explicit cap on inline actions. When omitted, adapts responsively via ResizeObserver. */
  maxVisible?: number
  /** Accessible label for the `role="toolbar"` container. */
  label?: string
  /** Accessible label for the overflow menu trigger button. */
  moreLabel?: string
  /** Control size applied to inline buttons and overflow trigger. */
  size?: 'sm' | 'md'
  /** Alignment of the overflow dropdown relative to its trigger. */
  align?: 'start' | 'center' | 'end'
  /** Displays the number of overflowed items next to the trigger icon. */
  showMoreCount?: boolean
  className?: string
}

const TOOLBAR_GAP_PX = 8

/**
 * Responsive toolbar overflow menu that keeps high-priority actions inline
 * and automatically collapses secondary actions into an accessible dropdown menu.
 */
export function OverflowMenu({
  items,
  maxVisible,
  label = 'Barra de ferramentas',
  moreLabel = 'Mais ações',
  size = 'md',
  align = 'end',
  showMoreCount = false,
  className,
}: OverflowMenuProps) {
  const toolbarRef = useRef<HTMLDivElement>(null)
  const measureItemRefs = useRef<Array<HTMLSpanElement | null>>([])
  const measureMoreRef = useRef<HTMLSpanElement>(null)

  const candidates = useMemo(() => items.filter((item) => !item.alwaysOverflow), [items])
  const forcedOverflow = useMemo(() => items.filter((item) => item.alwaysOverflow), [items])

  const [measuredVisibleCount, setMeasuredVisibleCount] = useState<number>(candidates.length)

  const computeLayout = useCallback(() => {
    if (maxVisible !== undefined) return
    const container = toolbarRef.current
    if (!container) return

    const availableWidth = container.clientWidth
    if (availableWidth <= 0) {
      setMeasuredVisibleCount(candidates.length)
      return
    }

    const itemWidths = candidates.map(
      (_, index) => measureItemRefs.current[index]?.getBoundingClientRect().width ?? 0,
    )
    const moreWidth = measureMoreRef.current?.getBoundingClientRect().width ?? 40

    const totalWithoutOverflow =
      itemWidths.reduce((sum, width) => sum + width, 0) +
      Math.max(0, candidates.length - 1) * TOOLBAR_GAP_PX +
      (forcedOverflow.length > 0 ? TOOLBAR_GAP_PX + moreWidth : 0)

    if (totalWithoutOverflow <= availableWidth) {
      setMeasuredVisibleCount(candidates.length)
      return
    }

    let usedWidth = moreWidth
    let fitCount = 0

    for (let index = 0; index < itemWidths.length; index++) {
      const nextWidth = itemWidths[index] + TOOLBAR_GAP_PX
      if (usedWidth + nextWidth <= availableWidth) {
        usedWidth += nextWidth
        fitCount += 1
      } else {
        break
      }
    }

    setMeasuredVisibleCount(fitCount)
  }, [candidates, forcedOverflow.length, maxVisible])

  useLayoutEffect(() => {
    computeLayout()
  }, [computeLayout])

  useEffect(() => {
    if (maxVisible !== undefined) return
    const container = toolbarRef.current
    if (!container || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => {
      computeLayout()
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [computeLayout, maxVisible])

  const effectiveVisibleCount =
    maxVisible !== undefined
      ? Math.max(0, Math.min(candidates.length, maxVisible))
      : Math.max(0, Math.min(candidates.length, measuredVisibleCount))

  const inlineItems = candidates.slice(0, effectiveVisibleCount)
  const overflowItems: OverflowMenuItem[] = [
    ...candidates.slice(effectiveVisibleCount),
    ...forcedOverflow,
  ]

  const menuItems: MenuItemData[] = overflowItems.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    onSelect: item.onSelect,
    disabled: item.disabled,
    danger: item.danger,
    separatorBefore: item.separatorBefore,
  }))

  const handleToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }

    const container = toolbarRef.current
    if (!container) return

    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    )
    const activeElement = document.activeElement as HTMLButtonElement | null
    const currentIndex = activeElement ? buttons.indexOf(activeElement) : -1
    if (currentIndex === -1 || buttons.length === 0) return

    event.preventDefault()

    if (event.key === 'Home') {
      buttons[0]?.focus()
      return
    }
    if (event.key === 'End') {
      buttons[buttons.length - 1]?.focus()
      return
    }

    const offset = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (currentIndex + offset + buttons.length) % buttons.length
    buttons[nextIndex]?.focus()
  }

  return (
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label={label}
      onKeyDown={handleToolbarKeyDown}
      className={cn(
        'relative flex min-h-[var(--am-control-height)] w-full items-center gap-2',
        className,
      )}
    >
      {maxVisible === undefined ? (
        <div
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 flex items-center gap-2 whitespace-nowrap"
        >
          {candidates.map((item, index) => (
            <span
              key={item.id}
              ref={(element) => {
                measureItemRefs.current[index] = element
              }}
              className={buttonVariants({ variant: item.variant ?? 'tertiary', size })}
            >
              {item.icon}
              <span>{item.label}</span>
            </span>
          ))}
          <span
            ref={measureMoreRef}
            className={cn(
              buttonVariants({ variant: 'tertiary', size }),
              !showMoreCount && 'min-w-9 px-2.5',
            )}
          >
            <MoreHorizontalIcon className="size-4" />
            {showMoreCount ? <span>{overflowItems.length || 1}</span> : null}
          </span>
        </div>
      ) : null}

      {inlineItems.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={item.disabled}
          onClick={item.onSelect}
          className={cn(
            buttonVariants({ variant: item.variant ?? 'tertiary', size }),
            'shrink-0 cursor-pointer whitespace-nowrap',
            item.danger &&
              item.variant !== 'primary' &&
              'text-am-danger hover:bg-am-danger-surface',
          )}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}

      {menuItems.length > 0 ? (
        <Menu
          align={align}
          items={menuItems}
          trigger={
            <button
              type="button"
              aria-label={showMoreCount ? `${moreLabel} (${menuItems.length})` : moreLabel}
              className={cn(
                buttonVariants({ variant: 'tertiary', size }),
                'shrink-0 cursor-pointer',
                !showMoreCount && 'min-w-9 px-2.5',
              )}
            >
              <MoreHorizontalIcon aria-hidden="true" className="size-4" />
              {showMoreCount ? (
                <span className="text-xs font-semibold tabular-nums">{menuItems.length}</span>
              ) : null}
            </button>
          }
        />
      ) : null}
    </div>
  )
}
