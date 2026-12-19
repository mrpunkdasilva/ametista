import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, Text, Stack } from '../../primitives'

export interface SubHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  description?: ReactNode
  breadcrumb?: ReactNode
  actions?: ReactNode
  tabs?: ReactNode
}

/**
 * Secondary page header displaying breadcrumb, page title, description, actions, and optional tabs.
 */
export function SubHeader({
  title,
  description,
  breadcrumb,
  actions,
  tabs,
  className,
  ...props
}: SubHeaderProps) {
  return (
    <Box
      className={cn('w-full border-b border-am-border bg-am-surface text-am-foreground', className)}
      {...props}
    >
      <Stack space={4} className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {breadcrumb ? <Box>{breadcrumb}</Box> : null}
        <Stack space={4} justify="between" className="sm:flex-row sm:items-center">
          <Stack space={1}>
            <Heading
              level={1}
              variant="title-2"
              className="text-xl font-bold tracking-tight sm:text-2xl"
            >
              {title}
            </Heading>
            {description ? (
              <Text variant="body-small" color="muted">
                {description}
              </Text>
            ) : null}
          </Stack>
          {actions ? <Inline space={2}>{actions}</Inline> : null}
        </Stack>
        {tabs ? <Box className="-mb-5 pt-1">{tabs}</Box> : null}
      </Stack>
    </Box>
  )
}
