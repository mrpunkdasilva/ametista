import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Avatar } from '../../components/avatar/avatar'
import type { MenuItemData } from '../../components/menu/menu'
import { Box, Span, Text } from '../../primitives'

export interface AvatarMenuUser {
  name: string
  email?: string
  src?: string
  initials?: string
  alt?: string
}

export interface AvatarMenuProps {
  user: AvatarMenuUser
  items: readonly MenuItemData[]
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  avatarSize?: 'sm' | 'md' | 'lg'
  showName?: boolean
  showChevron?: boolean
  triggerLabel?: string
  className?: string
}

/**
 * Accessible user profile dropdown menu triggered by an Avatar.
 */
export function AvatarMenu({
  user,
  items,
  align = 'end',
  side = 'bottom',
  avatarSize = 'sm',
  showName = false,
  showChevron = true,
  triggerLabel,
  className,
}: AvatarMenuProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger
        aria-label={triggerLabel ?? `Menu de ${user.name}`}
        className={cn(
          'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-am-full border border-transparent p-1 pr-2 text-sm font-medium text-am-foreground transition-colors',
          'hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
        )}
      >
        <Avatar
          src={user.src}
          alt={user.alt ?? user.name}
          initials={user.initials}
          size={avatarSize}
        />
        {showName ? <Span className="max-w-32 truncate">{user.name}</Span> : null}
        {showChevron ? (
          <ChevronDown aria-hidden="true" className="size-4 text-am-muted" />
        ) : null}
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner align={align} side={side} sideOffset={6} className="z-50">
          <MenuPrimitive.Popup
            className={cn(
              'min-w-56 origin-[var(--transform-origin)] rounded-am-md border border-am-border bg-am-surface p-1 text-sm text-am-foreground shadow-am-md transition-[opacity,transform]',
              'data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
              className,
            )}
          >
            <Box className="px-2.5 py-2">
              <Text variant="body-small" truncate className="font-semibold">
                {user.name}
              </Text>
              {user.email ? (
                <Text variant="caption" color="muted" truncate>
                  {user.email}
                </Text>
              ) : null}
            </Box>
            <MenuPrimitive.Separator className="my-1 h-px bg-am-border" />
            {items.map((item) => (
              <Box key={item.id}>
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
                  <Span>{item.label}</Span>
                </MenuPrimitive.Item>
              </Box>
            ))}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
}
