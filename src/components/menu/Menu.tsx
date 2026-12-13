import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { isValidElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface MenuItemData {
  id: string
  label: ReactNode
  onSelect: () => void
  icon?: ReactNode
  danger?: boolean
  disabled?: boolean
  /** Renders a visual separator above this item. */
  separatorBefore?: boolean
}

export interface MenuProps {
  trigger: ReactNode
  items: readonly MenuItemData[]
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

/**
 * Accessible dropdown action menu built on Base UI Menu primitives.
 */
export function Menu({
  trigger,
  items,
  align = 'start',
  side = 'bottom',
  className,
}: MenuProps) {
  return (
    <MenuPrimitive.Root>
      {isValidElement(trigger) ? (
        <MenuPrimitive.Trigger render={trigger} />
      ) : (
        <MenuPrimitive.Trigger>{trigger}</MenuPrimitive.Trigger>
      )}
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner align={align} side={side} sideOffset={6} className="z-50">
          <MenuPrimitive.Popup
            className={cn(
              'min-w-48 origin-[var(--transform-origin)] rounded-am-md border border-am-border bg-am-surface p-1 text-sm text-am-foreground shadow-am-md transition-[opacity,transform]',
              'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
              className,
            )}
          >
            {items.map((item) => (
              <div key={item.id}>
                {item.separatorBefore ? (
                  <MenuPrimitive.Separator className="my-1 h-px bg-am-border" />
                ) : null}
                <MenuPrimitive.Item
                  disabled={item.disabled}
                  onClick={item.onSelect}
                  className={cn(
                    'flex min-h-9 cursor-pointer items-center gap-2 rounded-am-sm px-2.5 py-1.5 outline-none transition-colors',
                    'data-[highlighted]:bg-am-surface-muted data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
                    item.danger && 'text-am-danger data-[highlighted]:bg-am-danger-surface',
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </MenuPrimitive.Item>
              </div>
            ))}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
}
