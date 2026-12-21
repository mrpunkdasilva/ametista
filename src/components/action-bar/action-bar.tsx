import { cva, type VariantProps } from 'class-variance-authority'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { CloseIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type ActionBarPlacement = 'inline' | 'floating' | 'docked'
export type ActionBarPosition = 'top' | 'bottom'
export type ActionBarOrientation = 'horizontal' | 'vertical'
export type ActionBarTone = 'default' | 'primary' | 'danger'
export type ActionBarSize = 'sm' | 'md'

export interface ActionBarItem {
  /** Unique identifier for the action. */
  id: string
  /** Visible and accessible label for the action. */
  label: string
  /** Optional icon from `../icon`. */
  icon?: ReactNode
  /** Visual emphasis tone for the action button. */
  tone?: ActionBarTone
  /** Optional keyboard shortcut hint displayed inside `<kbd>`. */
  shortcut?: string
  /** Whether the action is disabled. */
  disabled?: boolean
  /** Optional toggle state exposed via `aria-pressed`. */
  pressed?: boolean
  /** Hides the visible text label while keeping an accessible name. */
  iconOnly?: boolean
  /** Action-specific click handler. */
  onClick?: () => void
}

export const actionBarVariants = cva(
  'flex items-center gap-1.5 border-am-border bg-am-surface text-am-foreground',
  {
    variants: {
      placement: {
        inline: 'rounded-am-lg border shadow-am-sm',
        floating: 'fixed z-40 rounded-am-lg border shadow-am-md',
        docked: 'sticky z-30 w-full bg-am-surface/95 backdrop-blur-sm',
      },
      position: {
        top: '',
        bottom: '',
      },
      orientation: {
        horizontal: 'flex-row flex-wrap',
        vertical: 'flex-col items-stretch',
      },
      size: {
        sm: 'p-1.5',
        md: 'p-2',
      },
    },
    compoundVariants: [
      {
        placement: 'floating',
        position: 'bottom',
        orientation: 'horizontal',
        class: 'bottom-4 left-1/2 -translate-x-1/2',
      },
      {
        placement: 'floating',
        position: 'top',
        orientation: 'horizontal',
        class: 'top-4 left-1/2 -translate-x-1/2',
      },
      {
        placement: 'floating',
        orientation: 'vertical',
        position: 'bottom',
        class: 'bottom-4 left-4',
      },
      {
        placement: 'floating',
        orientation: 'vertical',
        position: 'top',
        class: 'top-4 left-4',
      },
      {
        placement: 'docked',
        position: 'bottom',
        class: 'bottom-0 border-t',
      },
      {
        placement: 'docked',
        position: 'top',
        class: 'top-0 border-b',
      },
    ],
    defaultVariants: {
      placement: 'inline',
      position: 'bottom',
      orientation: 'horizontal',
      size: 'md',
    },
  },
)

const itemToneClasses: Record<ActionBarTone, string> = {
  default:
    'border-transparent bg-transparent text-am-foreground hover:bg-am-surface-muted aria-[pressed=true]:border-am-primary/30 aria-[pressed=true]:bg-am-secondary aria-[pressed=true]:text-am-secondary-fg',
  primary:
    'border-transparent bg-am-primary text-am-primary-fg hover:bg-am-primary-hover active:bg-am-primary-active',
  danger: 'border-transparent bg-am-danger-surface/60 text-am-danger hover:bg-am-danger-surface',
}

export interface ActionBarProps extends VariantProps<typeof actionBarVariants> {
  /** Ordered actions rendered inside the toolbar. */
  items: readonly ActionBarItem[]
  /** Callback invoked whenever any enabled action is triggered. */
  onAction?: (item: ActionBarItem) => void
  /** Accessible label for the `role="toolbar"` landmark. */
  label?: string
  /** Optional selected item count shown at the start of the bar. */
  selectionCount?: number
  /** Formatter for the selection summary text. */
  selectionLabel?: (count: number) => string
  /** Optional dismiss handler; renders a close button and handles `Escape`. */
  onDismiss?: () => void
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  className?: string
}

const defaultSelectionLabel = (count: number) => `${count} selected`

/**
 * Floating, docked, or inline multi-action toolbar with WAI-ARIA roving tabindex
 * and arrow-key navigation.
 */
export function ActionBar({
  items,
  onAction,
  placement = 'inline',
  position = 'bottom',
  orientation = 'horizontal',
  size = 'md',
  label = 'Actions toolbar',
  selectionCount,
  selectionLabel = defaultSelectionLabel,
  onDismiss,
  dismissLabel = 'Dismiss toolbar',
  className,
}: ActionBarProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const firstEnabledIdx = items.findIndex((item) => !item.disabled)
  const initialFocusIndex = firstEnabledIdx >= 0 ? firstEnabledIdx : onDismiss ? items.length : 0
  const [focusedIndex, setFocusedIndex] = useState<number>(initialFocusIndex)

  const totalStops = items.length + (onDismiss ? 1 : 0)

  const isStopDisabled = (index: number): boolean => {
    if (index < items.length) {
      return Boolean(items[index]?.disabled)
    }
    return false
  }

  const findNextEnabledIndex = (startIndex: number, step: 1 | -1): number | null => {
    if (totalStops === 0) return null
    for (let offset = 1; offset <= totalStops; offset += 1) {
      const candidate = (startIndex + step * offset + totalStops) % totalStops
      if (!isStopDisabled(candidate)) {
        return candidate
      }
    }
    return null
  }

  const findBoundaryIndex = (fromEnd: boolean): number | null => {
    if (totalStops === 0) return null
    for (let offset = 0; offset < totalStops; offset += 1) {
      const candidate = fromEnd ? totalStops - 1 - offset : offset
      if (!isStopDisabled(candidate)) {
        return candidate
      }
    }
    return null
  }

  const moveFocusTo = (nextIndex: number | null) => {
    if (nextIndex === null) return
    setFocusedIndex(nextIndex)
    buttonRefs.current[nextIndex]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'

    if (event.key === nextKey) {
      event.preventDefault()
      moveFocusTo(findNextEnabledIndex(currentIndex, 1))
      return
    }

    if (event.key === prevKey) {
      event.preventDefault()
      moveFocusTo(findNextEnabledIndex(currentIndex, -1))
      return
    }

    if (event.key === 'Home') {
      event.preventDefault()
      moveFocusTo(findBoundaryIndex(false))
      return
    }

    if (event.key === 'End') {
      event.preventDefault()
      moveFocusTo(findBoundaryIndex(true))
      return
    }

    if (event.key === 'Escape' && onDismiss) {
      event.preventDefault()
      onDismiss()
    }
  }

  const activeTabStop = !isStopDisabled(focusedIndex) ? focusedIndex : initialFocusIndex

  return (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation ?? 'horizontal'}
      className={cn(actionBarVariants({ placement, position, orientation, size }), className)}
    >
      {selectionCount !== undefined ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            'flex items-center px-2.5 text-xs font-semibold text-am-foreground',
            orientation === 'vertical'
              ? 'border-b border-am-border pb-2'
              : 'border-r border-am-border pr-3',
          )}
        >
          <span>{selectionLabel(selectionCount)}</span>
        </div>
      ) : null}

      <div
        className={cn(
          'flex items-center gap-1',
          orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row flex-wrap',
        )}
      >
        {items.map((item, index) => {
          const tone = item.tone ?? 'default'
          const isFocusable = !item.disabled && index === activeTabStop

          return (
            <button
              key={item.id}
              ref={(element) => {
                buttonRefs.current[index] = element
              }}
              type="button"
              disabled={item.disabled}
              tabIndex={isFocusable ? 0 : -1}
              aria-label={item.iconOnly ? item.label : undefined}
              aria-pressed={item.pressed}
              onFocus={() => setFocusedIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onClick={() => {
                if (item.disabled) return
                item.onClick?.()
                onAction?.(item)
              }}
              className={cn(
                'inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border px-2.5 text-xs font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
                size === 'sm' ? 'h-9 px-2.5' : 'h-9 px-3 text-sm',
                orientation === 'vertical' && 'justify-between',
                itemToneClasses[tone],
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {item.icon}
                {item.iconOnly ? (
                  <VisuallyHidden>{item.label}</VisuallyHidden>
                ) : (
                  <span>{item.label}</span>
                )}
              </span>
              {item.shortcut && !item.iconOnly ? (
                <kbd
                  aria-hidden="true"
                  className="ml-1 rounded-am-sm border border-am-border bg-am-surface-muted px-1.5 py-0.5 font-am-mono text-[10px] font-medium text-am-muted"
                >
                  {item.shortcut}
                </kbd>
              ) : null}
            </button>
          )
        })}
      </div>

      {onDismiss ? (
        <div
          className={cn(
            'flex items-center',
            orientation === 'vertical'
              ? 'border-t border-am-border pt-1.5'
              : 'ml-auto border-l border-am-border pl-1.5',
          )}
        >
          <button
            ref={(element) => {
              buttonRefs.current[items.length] = element
            }}
            type="button"
            tabIndex={activeTabStop === items.length ? 0 : -1}
            aria-label={dismissLabel}
            onFocus={() => setFocusedIndex(items.length)}
            onKeyDown={(event) => handleKeyDown(event, items.length)}
            onClick={onDismiss}
            className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
          >
            <CloseIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
