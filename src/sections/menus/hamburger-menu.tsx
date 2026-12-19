import { Menu as MenuIcon } from 'lucide-react'
import { type MouseEvent, type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { Drawer } from '../../components/drawer/drawer'
import { IconButton } from '../../components/icon-button/icon-button'
import { List, ListItem, Nav, Span } from '../../primitives'

export interface HamburgerMenuItem {
  id: string
  label: ReactNode
  href?: string
  icon?: ReactNode
  active?: boolean
  disabled?: boolean
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
}

export interface HamburgerMenuProps {
  items?: readonly HamburgerMenuItem[]
  children?: ReactNode
  title?: string
  description?: string
  triggerLabel?: string
  footer?: ReactNode
  side?: 'right' | 'bottom'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/**
 * Accessible hamburger menu button that opens a navigation drawer.
 */
export function HamburgerMenu({
  items,
  children,
  title = 'Menu',
  description,
  triggerLabel = 'Abrir menu',
  footer,
  side = 'right',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}: HamburgerMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  return (
    <Drawer
      title={title}
      description={description}
      side={side}
      open={open}
      onOpenChange={handleOpenChange}
      footer={footer}
      className={className}
      trigger={
        <IconButton
          label={triggerLabel}
          variant="tertiary"
          icon={<MenuIcon aria-hidden="true" className="size-5" />}
        />
      }
    >
      {items && items.length > 0 ? (
        <Nav aria-label={title}>
          <List className="flex flex-col gap-1">
            {items.map((item) => {
              const itemClassName = cn(
                'flex min-h-11 w-full items-center gap-3 rounded-am-md px-3 py-2 text-sm font-medium transition-colors',
                'text-am-foreground hover:bg-am-surface-muted',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                item.active && 'bg-am-secondary text-am-secondary-fg font-semibold',
                item.disabled && 'pointer-events-none opacity-50',
              )

              const content = (
                <>
                  {item.icon ? <Span className="inline-flex shrink-0">{item.icon}</Span> : null}
                  <Span>{item.label}</Span>
                </>
              )

              return (
                <ListItem key={item.id}>
                  {item.href && !item.disabled ? (
                    <a
                      href={item.href}
                      aria-current={item.active ? 'page' : undefined}
                      onClick={(event) => {
                        item.onClick?.(event)
                        handleOpenChange(false)
                      }}
                      className={itemClassName}
                    >
                      {content}
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={item.disabled}
                      aria-current={item.active ? 'page' : undefined}
                      onClick={(event) => {
                        item.onClick?.(event)
                        handleOpenChange(false)
                      }}
                      className={cn(
                        itemClassName,
                        'cursor-pointer text-left disabled:cursor-not-allowed',
                      )}
                    >
                      {content}
                    </button>
                  )}
                </ListItem>
              )
            })}
          </List>
        </Nav>
      ) : null}
      {children}
    </Drawer>
  )
}
