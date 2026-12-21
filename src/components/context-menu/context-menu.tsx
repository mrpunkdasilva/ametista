import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu'
import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface ContextMenuItemData {
  /** Unique identifier for the menu item. */
  id: string
  /** Visible item label. */
  label: ReactNode
  /** Callback executed when the item is activated. */
  onSelect: () => void
  /** Optional leading decorative icon (`aria-hidden="true"` recommended). */
  icon?: ReactNode
  /** Optional keyboard shortcut hint displayed on the right. */
  shortcut?: string
  /** Styles the item with danger emphasis for destructive actions. */
  danger?: boolean
  /** Disables interaction with this item. */
  disabled?: boolean
  /** Renders a visual separator directly above this item. */
  separatorBefore?: boolean
}

export interface ContextMenuGroupData {
  /** Unique identifier for the group. */
  id: string
  /** Accessible and visible group heading. */
  label: string
  /** Items rendered inside this group. */
  items: readonly ContextMenuItemData[]
}

export interface ContextMenuProps {
  /** Target area that opens the menu on right-click, long press, or keyboard (`Shift+F10` / `ContextMenu`). */
  children: ReactNode
  /** Flat list of context menu items. */
  items?: readonly ContextMenuItemData[]
  /** Optional grouped sections of context menu items. */
  groups?: readonly ContextMenuGroupData[]
  /** Controlled open state. */
  open?: boolean
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Disables opening the context menu. */
  disabled?: boolean
  /** Makes the trigger region focusable via `tabIndex={0}` for keyboard access when children have no focusable controls. */
  focusable?: boolean
  /** Accessible label for the context menu trigger region. */
  ariaLabel?: string
  /** Accessible label for the opened `role="menu"` popup. */
  menuAriaLabel?: string
  /** Class name applied to the trigger wrapper. */
  className?: string
  /** Class name applied to the menu popup container. */
  popupClassName?: string
}

function renderMenuItem(item: ContextMenuItemData) {
  return (
    <div key={item.id}>
      {item.separatorBefore ? (
        <ContextMenuPrimitive.Separator className="my-1 h-px bg-am-border" />
      ) : null}
      <ContextMenuPrimitive.Item
        disabled={item.disabled}
        onClick={item.onSelect}
        className={cn(
          'flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-am-sm px-2.5 py-1.5 outline-none transition-colors',
          'data-[highlighted]:bg-am-surface-muted data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
          item.danger && 'text-am-danger data-[highlighted]:bg-am-danger-surface',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {item.icon}
          <span className="truncate">{item.label}</span>
        </span>
        {item.shortcut ? (
          <kbd className="shrink-0 font-am-mono text-[11px] text-am-muted">{item.shortcut}</kbd>
        ) : null}
      </ContextMenuPrimitive.Item>
    </div>
  )
}

/**
 * Accessible context menu triggered by right-click, touch long-press,
 * or keyboard (`Shift+F10` / `ContextMenu` key), built on Base UI primitives.
 */
export function ContextMenu({
  children,
  items = [],
  groups = [],
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  focusable = true,
  ariaLabel = 'Context menu region',
  menuAriaLabel = 'Context menu',
  className,
  popupClassName,
}: ContextMenuProps) {
  const lastFocusedRef = useRef<HTMLElement | null>(null)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return

    const isContextMenuShortcut =
      (event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu'

    if (!isContextMenuShortcut) return

    event.preventDefault()
    event.stopPropagation()

    const active = document.activeElement
    const anchorEl =
      active instanceof HTMLElement && event.currentTarget.contains(active)
        ? active
        : event.currentTarget
    lastFocusedRef.current = anchorEl

    const rect = anchorEl.getBoundingClientRect()
    const contextEvent = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + Math.min(rect.width / 2, 24),
      clientY: rect.top + Math.min(rect.height / 2, 24),
    })
    event.currentTarget.dispatchEvent(contextEvent)
  }

  return (
    <ContextMenuPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      disabled={disabled}
      onOpenChange={(nextOpen, details) => {
        onOpenChange?.(nextOpen)
        if (!nextOpen && details.reason === 'escape-key' && lastFocusedRef.current) {
          const target = lastFocusedRef.current
          lastFocusedRef.current = null
          queueMicrotask(() => {
            target.focus()
          })
        }
      }}
    >
      <ContextMenuPrimitive.Trigger
        role={focusable ? 'region' : undefined}
        aria-label={focusable ? ariaLabel : undefined}
        tabIndex={focusable ? 0 : undefined}
        onKeyDown={handleKeyDown}
        className={cn(
          focusable &&
            'rounded-am-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
          className,
        )}
      >
        {children}
      </ContextMenuPrimitive.Trigger>

      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner className="z-50">
          <ContextMenuPrimitive.Popup
            aria-label={menuAriaLabel}
            className={cn(
              'min-w-52 origin-[var(--transform-origin)] rounded-am-md border border-am-border bg-am-surface p-1 text-sm text-am-foreground shadow-am-md transition-[opacity,transform]',
              'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none',
              popupClassName,
            )}
          >
            {items.map((item) => renderMenuItem(item))}

            {groups.map((group, groupIndex) => (
              <ContextMenuPrimitive.Group key={group.id}>
                {items.length > 0 || groupIndex > 0 ? (
                  <ContextMenuPrimitive.Separator className="my-1 h-px bg-am-border" />
                ) : null}
                <ContextMenuPrimitive.GroupLabel className="px-2.5 py-1 text-xs font-semibold text-am-muted">
                  {group.label}
                </ContextMenuPrimitive.GroupLabel>
                {group.items.map((item) => renderMenuItem(item))}
              </ContextMenuPrimitive.Group>
            ))}
          </ContextMenuPrimitive.Popup>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  )
}
