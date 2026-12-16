import type { ReactNode } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { cn } from '../../lib/cn'
import { Box, ListItem, OrderedList, Text, Region, Span, Time } from '../../primitives'

export interface ActivityFeedItem {
  id: string
  actor: string
  action: string
  target?: string
  time: string
  icon?: ReactNode
}

export interface ActivityFeedProps {
  /** Chronological list of activity entries. */
  items: readonly ActivityFeedItem[]
  /** Accessible label for the activity feed landmark. */
  label?: string
  /** Message displayed when there are no items. */
  emptyMessage?: string
  /** Additional container classes. */
  className?: string
}

/**
 * Chronological activity feed displaying actor actions, optional targets, icons, and timestamps.
 */
export function ActivityFeed({
  items,
  label = 'Atividades recentes',
  emptyMessage = 'Nenhuma atividade registrada.',
  className,
}: ActivityFeedProps) {
  return (
    <Region aria-label={label} className={cn('w-full', className)}>
      {items.length > 0 ? (
        <OrderedList className="divide-y divide-am-border rounded-am-lg border border-am-border bg-am-surface shadow-am-sm">
          {items.map((item) => (
            <ListItem key={item.id} className="flex items-start gap-3 p-4">
              {item.icon ? (
                <Span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-am-full bg-am-surface-muted text-am-primary"
                >
                  {item.icon}
                </Span>
              ) : (
                <Avatar alt={item.actor} size="sm" />
              )}

              <Box className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                <Text variant="body-small">
                  <Span className="font-semibold">{item.actor}</Span>{' '}
                  <Span className="text-am-muted">{item.action}</Span>
                  {item.target ? (
                    <>
                      {' '}
                      <Span className="font-medium text-am-foreground">{item.target}</Span>
                    </>
                  ) : null}
                </Text>
                <Time className="shrink-0 text-xs leading-4 text-am-muted">
                  {item.time}
                </Time>
              </Box>
            </ListItem>
          ))}
        </OrderedList>
      ) : (
        <Box className="rounded-am-lg border border-dashed border-am-border bg-am-surface-muted/40 p-6 text-center text-sm text-am-muted">
          {emptyMessage}
        </Box>
      )}
    </Region>
  )
}
