import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Text, Stack } from '../../primitives'

export interface EmptyStateProps {
  /** Optional decorative icon rendered above the title. */
  icon?: ReactNode
  /** Main heading describing the empty state. */
  title: string
  /** Supporting text explaining why the area is empty or what to do next. */
  description?: string
  /** Primary call-to-action element, typically a Button. */
  action?: ReactNode
  /** Secondary call-to-action element. */
  secondaryAction?: ReactNode
  /** Reduces vertical padding and typography scale for tight containers. */
  compact?: boolean
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <Stack
      space={compact ? 2 : 3}
      align="center"
      justify="center"
      className={cn(
        'rounded-am-lg border border-dashed border-am-border bg-am-surface text-center',
        compact ? 'px-4 py-6' : 'px-6 py-12',
        className,
      )}
    >
      {icon ? (
        <Box
          aria-hidden="true"
          background="muted"
          radius="full"
          className={cn(
            'flex items-center justify-center text-am-muted',
            compact ? 'size-10' : 'size-12',
          )}
        >
          {icon}
        </Box>
      ) : null}
      <Heading
        level={2}
        variant="body"
        color="foreground"
        className={cn('font-semibold', compact ? 'text-sm' : 'text-base')}
      >
        {title}
      </Heading>
      {description ? (
        <Text color="muted" className={cn('max-w-sm', compact ? 'text-xs' : 'text-sm')}>
          {description}
        </Text>
      ) : null}
      {action || secondaryAction ? (
        <Inline
          space={2}
          align="center"
          className={cn('justify-center', compact ? 'mt-2' : 'mt-3')}
        >
          {action}
          {secondaryAction}
        </Inline>
      ) : null}
    </Stack>
  )
}
