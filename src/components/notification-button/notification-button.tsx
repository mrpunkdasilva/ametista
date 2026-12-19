import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { BellIcon, CheckCheckIcon } from '../icon'
import { type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { Box, Inline, List, ListItem, Text, Span } from '../../primitives'
import { IconButton } from '../icon-button/icon-button'

export interface NotificationItem {
  id: string
  title: string
  description?: string
  time?: string
  read?: boolean
  onSelect?: () => void
}

export interface NotificationButtonProps {
  notifications?: readonly NotificationItem[]
  /** Overrides the unread badge count when managing notifications externally. */
  unreadCount?: number
  title?: string
  emptyMessage?: string
  markAllLabel?: string
  label?: string
  align?: 'start' | 'center' | 'end'
  onMarkAllRead?: () => void
  onSelectNotification?: (id: string) => void
  footer?: ReactNode
  className?: string
}

/**
 * Isolated notification bell button with unread badge and interactive popover list.
 */
export function NotificationButton({
  notifications = [],
  unreadCount: controlledUnreadCount,
  title = 'Notificações',
  emptyMessage = 'Nenhuma notificação no momento.',
  markAllLabel = 'Marcar todas como lidas',
  label,
  align = 'end',
  onMarkAllRead,
  onSelectNotification,
  footer,
  className,
}: NotificationButtonProps) {
  const [localReadIds, setLocalReadIds] = useState<ReadonlySet<string>>(() => new Set())
  const [allMarkedRead, setAllMarkedRead] = useState(false)

  const isItemRead = (item: NotificationItem) =>
    Boolean(item.read) || allMarkedRead || localReadIds.has(item.id)

  const computedUnread = notifications.filter((item) => !isItemRead(item)).length
  const unreadCount = controlledUnreadCount ?? computedUnread

  const resolvedLabel =
    label ?? (unreadCount > 0 ? `${title} (${unreadCount} não lidas)` : title)

  const handleSelect = (item: NotificationItem) => {
    if (!onSelectNotification) {
      setLocalReadIds((prev) => new Set(prev).add(item.id))
    }
    item.onSelect?.()
    onSelectNotification?.(item.id)
  }

  const handleMarkAllRead = () => {
    if (!onMarkAllRead) {
      setAllMarkedRead(true)
    }
    onMarkAllRead?.()
  }

  return (
    <PopoverPrimitive.Root>
      <Box className={cn('relative inline-flex', className)}>
        <PopoverPrimitive.Trigger
          render={
            <IconButton
              label={resolvedLabel}
              variant="tertiary"
              icon={<BellIcon aria-hidden="true" className="size-5" />}
            />
          }
        />
        {unreadCount > 0 ? (
          <Span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-1 inline-flex min-w-4 items-center justify-center rounded-am-full bg-am-primary px-1 text-[10px] leading-4 font-bold text-am-primary-fg"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Span>
        ) : null}
      </Box>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner align={align} sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup className="w-[min(22rem,calc(100vw-2rem))] rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md">
            <Inline space={2} align="center" wrap={false} className="justify-between">
              <PopoverPrimitive.Title className="text-base font-semibold">
                {title}
              </PopoverPrimitive.Title>
              {unreadCount > 0 ? (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-am-sm px-2 py-1 text-xs font-medium text-am-primary transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                >
                  <CheckCheckIcon aria-hidden="true" className="size-3.5" />
                  <Span>{markAllLabel}</Span>
                </button>
              ) : null}
            </Inline>

            {notifications.length > 0 ? (
              <List className="mt-3 flex max-h-72 flex-col gap-1 overflow-y-auto">
                {notifications.map((item) => {
                  const read = isItemRead(item)
                  return (
                    <ListItem key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={cn(
                          'flex w-full cursor-pointer items-start gap-2.5 rounded-am-md px-2.5 py-2 text-left transition-colors hover:bg-am-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
                          !read && 'bg-am-surface-muted/60',
                        )}
                      >
                        <Span
                          aria-hidden="true"
                          className={cn(
                            'mt-1.5 size-2 shrink-0 rounded-am-full',
                            read ? 'bg-transparent' : 'bg-am-primary',
                          )}
                        />
                        <Span className="min-w-0 flex-1">
                          <Span className="block truncate text-sm font-medium text-am-foreground">
                            {item.title}
                          </Span>
                          {item.description ? (
                            <Span className="mt-0.5 block text-xs text-am-muted">
                              {item.description}
                            </Span>
                          ) : null}
                          {item.time ? (
                            <Span className="mt-1 block text-[11px] text-am-muted">
                              {item.time}
                            </Span>
                          ) : null}
                        </Span>
                      </button>
                    </ListItem>
                  )
                })}
              </List>
            ) : (
              <Text color="muted" className="mt-3 py-4 text-center text-sm">
                {emptyMessage}
              </Text>
            )}

            {footer ? <Box className="mt-3 border-t border-am-border pt-3">{footer}</Box> : null}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
