import { useId, useState, type ReactNode } from 'react'
import { AlertCircleIcon, CheckIcon, ChevronDownIcon } from '../icon'
import { cn } from '../../lib/cn'
import {
  Box,
  Heading,
  Inline,
  ListItem,
  OrderedList,
  Region,
  Span,
  Stack,
  Text,
  Time,
} from '../../primitives'

export type TimelineStatus = 'completed' | 'current' | 'upcoming' | 'error'

export type TimelineVariant =
  | 'default'
  | 'alternating'
  | 'compact'
  | 'cards'
  | 'milestone'
  | 'collapsible'

export interface TimelineItem {
  /** Unique identifier for the timeline entry. */
  id: string
  /** Primary heading for the timeline entry. */
  title: string
  /** Optional supporting description. */
  description?: string
  /** Optional rich details rendered when expanded in `collapsible` variant. */
  details?: ReactNode
  /** Human-readable timestamp displayed inside `<Time>`. */
  timestamp?: string
  /** Machine-readable ISO date/time string passed to `<Time dateTime>`. */
  dateTime?: string
  /** Visual and semantic state of the timeline entry. */
  status?: TimelineStatus
  /** Custom icon rendered inside the status indicator. */
  icon?: ReactNode
  /** Optional metadata slot rendered below the description. */
  meta?: ReactNode
}

export interface TimelineProps {
  /** Ordered list of timeline entries. */
  items: readonly TimelineItem[]
  /** Visual and structural variant of the timeline. */
  variant?: TimelineVariant
  /** Layout direction of the timeline (applies to `default` variant). */
  orientation?: 'vertical' | 'horizontal'
  /** Item IDs expanded by default when `variant="collapsible"`. Defaults to items with `status === 'current'`. */
  defaultExpandedIds?: string[]
  /** Accessible label for the timeline region landmark. */
  ariaLabel?: string
  className?: string
}

export interface StepTrackerStep {
  /** Unique identifier for the step. */
  id: string
  /** Step title. */
  title: string
  /** Optional supporting description. */
  description?: string
  /** Optional human-readable timestamp. */
  timestamp?: string
  /** Optional machine-readable ISO date/time string. */
  dateTime?: string
}

export interface StepTrackerProps {
  /** Ordered list of steps in the workflow. */
  steps: readonly StepTrackerStep[]
  /** Zero-based index of the active step. */
  currentStepIndex: number
  /** Optional zero-based index of a step in an error state. */
  errorStepIndex?: number
  /** Layout direction of the step tracker. */
  orientation?: 'vertical' | 'horizontal'
  /** Accessible label for the step tracker region landmark. */
  ariaLabel?: string
  className?: string
}

const indicatorClasses: Record<TimelineStatus, string> = {
  completed: 'border-am-primary bg-am-primary text-am-primary-fg',
  current: 'border-2 border-am-primary bg-am-surface text-am-primary shadow-am-sm',
  error: 'border-am-danger bg-am-danger-surface text-am-danger',
  upcoming: 'border-am-border bg-am-surface-muted text-am-muted',
}

const compactDotClasses: Record<TimelineStatus, string> = {
  completed: 'border-am-primary bg-am-primary',
  current: 'border-2 border-am-primary bg-am-surface',
  error: 'border-am-danger bg-am-danger',
  upcoming: 'border-am-border bg-am-surface-muted',
}

const connectorClasses: Record<TimelineStatus, string> = {
  completed: 'bg-am-primary',
  current: 'bg-am-border',
  error: 'bg-am-danger',
  upcoming: 'bg-am-border',
}

const cardClasses: Record<TimelineStatus, string> = {
  completed: 'border-am-border bg-am-surface',
  current: 'border-am-primary bg-am-surface ring-1 ring-am-primary/20',
  error: 'border-am-danger bg-am-danger-surface/30',
  upcoming: 'border-am-border bg-am-surface',
}

function getTitleClass(status: TimelineStatus) {
  return cn(
    'font-semibold',
    status === 'error'
      ? 'text-am-danger'
      : status === 'upcoming'
        ? 'text-am-muted'
        : 'text-am-foreground',
  )
}

function renderDefaultIndicatorContent(status: TimelineStatus) {
  switch (status) {
    case 'completed':
      return <CheckIcon aria-hidden="true" className="size-4" />
    case 'error':
      return <AlertCircleIcon aria-hidden="true" className="size-4" />
    case 'current':
      return <Span aria-hidden="true" className="size-2.5 rounded-am-full bg-am-primary" />
    case 'upcoming':
      return <Span aria-hidden="true" className="size-2 rounded-am-full bg-am-muted" />
  }
}

function renderIndicator(item: TimelineItem, status: TimelineStatus) {
  return (
    <Span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-am-full border transition-colors',
        indicatorClasses[status],
      )}
    >
      {item.icon ?? renderDefaultIndicatorContent(status)}
    </Span>
  )
}

function renderTimestamp(item: TimelineItem, className?: string) {
  if (!item.timestamp) return null
  return (
    <Time dateTime={item.dateTime} className={cn('shrink-0 text-xs text-am-muted', className)}>
      {item.timestamp}
    </Time>
  )
}

/** Chronological timeline displaying ordered events across multiple layout variants. */
export function Timeline({
  items,
  variant = 'default',
  orientation = 'vertical',
  defaultExpandedIds,
  ariaLabel = 'Timeline',
  className,
}: TimelineProps) {
  const baseId = useId()
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    if (defaultExpandedIds !== undefined) {
      return new Set(defaultExpandedIds)
    }
    return new Set(items.filter((item) => item.status === 'current').map((item) => item.id))
  })

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const isHorizontalDefault = variant === 'default' && orientation === 'horizontal'

  const renderMilestoneHeader = () => {
    if (variant !== 'milestone') return null
    const totalCount = items.length
    const completedCount = items.filter((item) => item.status === 'completed').length
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

    return (
      <Stack space={2} className="mb-5 rounded-am-lg border border-am-border bg-am-surface p-4 shadow-am-sm">
        <Inline space={2} align="baseline" className="justify-between">
          <Text variant="body-small" className="font-semibold text-am-foreground">
            {completedCount} of {totalCount} milestones completed
          </Text>
          <Text variant="body-small" color="muted">
            {percentage}%
          </Text>
        </Inline>
        <Box
          role="progressbar"
          aria-label={`${ariaLabel} progress`}
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
        >
          <Box
            className="h-full rounded-am-full bg-am-primary transition-all"
            style={{ width: `${percentage}%` }}
          />
        </Box>
      </Stack>
    )
  }

  return (
    <Region aria-label={ariaLabel} className={cn('w-full', className)}>
      {renderMilestoneHeader()}

      <OrderedList
        className={cn(
          'flex',
          isHorizontalDefault ? 'flex-row items-start overflow-x-auto pb-2' : 'flex-col',
        )}
      >
        {items.map((item, index) => {
          const status: TimelineStatus = item.status ?? 'upcoming'
          const isLast = index === items.length - 1
          const isCurrent = status === 'current'
          const titleClass = getTitleClass(status)
          const indicator = renderIndicator(item, status)

          if (isHorizontalDefault) {
            return (
              <ListItem
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn('flex flex-col', !isLast ? 'min-w-40 flex-1' : 'shrink-0')}
              >
                <Box className="flex w-full items-center">
                  {indicator}
                  {!isLast ? (
                    <Box
                      aria-hidden="true"
                      className={cn('mx-2 h-0.5 flex-1', connectorClasses[status])}
                    />
                  ) : null}
                </Box>

                <Stack space={1} className={cn('mt-2.5', !isLast && 'pr-4')}>
                  <Heading level={3} variant="body-small" className={titleClass}>
                    {item.title}
                  </Heading>
                  {renderTimestamp(item)}
                  {item.description ? (
                    <Text variant="body-small" color="muted">
                      {item.description}
                    </Text>
                  ) : null}
                  {item.meta ? <Box className="pt-1">{item.meta}</Box> : null}
                </Stack>
              </ListItem>
            )
          }

          if (variant === 'alternating') {
            const isEven = index % 2 === 0
            return (
              <ListItem
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="grid grid-cols-[auto_1fr] gap-x-4 md:grid-cols-[1fr_auto_1fr] md:gap-x-6"
              >
                <Stack
                  space={0}
                  align="center"
                  className="col-start-1 row-start-1 shrink-0 md:col-start-2"
                >
                  {indicator}
                  {!isLast ? (
                    <Box
                      aria-hidden="true"
                      className={cn('my-1.5 min-h-8 w-0.5 flex-1', connectorClasses[status])}
                    />
                  ) : null}
                </Stack>

                <Stack
                  space={1}
                  className={cn(
                    'col-start-2 row-start-1 min-w-0',
                    !isLast && 'pb-8',
                    isEven ? 'md:col-start-1 md:text-right' : 'md:col-start-3',
                  )}
                >
                  <Inline
                    space={2}
                    align="baseline"
                    className={cn('justify-between', isEven && 'md:flex-row-reverse')}
                  >
                    <Heading level={3} variant="body-small" className={titleClass}>
                      {item.title}
                    </Heading>
                    {renderTimestamp(item)}
                  </Inline>

                  {item.description ? (
                    <Text variant="body-small" color="muted">
                      {item.description}
                    </Text>
                  ) : null}

                  {item.meta ? (
                    <Box className={cn('pt-1', isEven && 'md:flex md:justify-end')}>
                      {item.meta}
                    </Box>
                  ) : null}
                </Stack>
              </ListItem>
            )
          }

          if (variant === 'compact') {
            return (
              <ListItem
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex"
              >
                <Box className="flex w-full gap-2.5">
                  <Stack space={0} align="center" className="shrink-0 pt-1.5">
                    <Span
                      aria-hidden="true"
                      className={cn('size-2.5 rounded-am-full border', compactDotClasses[status])}
                    />
                    {!isLast ? (
                      <Box
                        aria-hidden="true"
                        className={cn('my-1 min-h-4 w-px flex-1', connectorClasses[status])}
                      />
                    ) : null}
                  </Stack>

                  <Stack space={0} className={cn('min-w-0 flex-1', !isLast && 'pb-3')}>
                    <Inline space={2} align="baseline" className="justify-between">
                      <Heading level={3} variant="body-small" className={titleClass}>
                        {item.title}
                      </Heading>
                      {renderTimestamp(item)}
                    </Inline>

                    {item.description ? (
                      <Text variant="body-small" color="muted">
                        {item.description}
                      </Text>
                    ) : null}

                    {item.meta ? <Box className="pt-1">{item.meta}</Box> : null}
                  </Stack>
                </Box>
              </ListItem>
            )
          }

          if (variant === 'cards') {
            return (
              <ListItem
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex"
              >
                <Box className="flex w-full gap-3">
                  <Stack space={0} align="center" className="shrink-0">
                    {indicator}
                    {!isLast ? (
                      <Box
                        aria-hidden="true"
                        className={cn('my-1.5 min-h-6 w-0.5 flex-1', connectorClasses[status])}
                      />
                    ) : null}
                  </Stack>

                  <Box className={cn('min-w-0 flex-1', !isLast && 'pb-4')}>
                    <Stack
                      space={1}
                      className={cn(
                        'rounded-am-lg border p-4 shadow-am-sm transition-colors',
                        cardClasses[status],
                      )}
                    >
                      <Inline space={2} align="baseline" className="justify-between">
                        <Heading level={3} variant="body-small" className={titleClass}>
                          {item.title}
                        </Heading>
                        {renderTimestamp(item)}
                      </Inline>

                      {item.description ? (
                        <Text variant="body-small" color="muted">
                          {item.description}
                        </Text>
                      ) : null}

                      {item.meta ? <Box className="pt-1">{item.meta}</Box> : null}
                    </Stack>
                  </Box>
                </Box>
              </ListItem>
            )
          }

          if (variant === 'collapsible') {
            const hasExpandable = Boolean(item.description || item.details)
            const isExpanded = expandedIds.has(item.id)
            const panelId = `${baseId}-panel-${item.id}`

            return (
              <ListItem
                key={item.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex"
              >
                <Box className="flex w-full gap-3">
                  <Stack space={0} align="center" className="shrink-0">
                    {indicator}
                    {!isLast ? (
                      <Box
                        aria-hidden="true"
                        className={cn('my-1.5 min-h-6 w-0.5 flex-1', connectorClasses[status])}
                      />
                    ) : null}
                  </Stack>

                  <Stack space={1} className={cn('min-w-0 flex-1', !isLast && 'pb-6')}>
                    <Inline space={2} align="center" className="justify-between">
                      {hasExpandable ? (
                        <Heading level={3} variant="body-small" className="min-w-0 flex-1">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            onClick={() => toggleItem(item.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-am-sm text-left transition-colors hover:text-am-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                          >
                            <Span className={titleClass}>{item.title}</Span>
                            <ChevronDownIcon
                              aria-hidden="true"
                              className={cn(
                                'size-4 shrink-0 text-am-muted transition-transform',
                                isExpanded && 'rotate-180',
                              )}
                            />
                          </button>
                        </Heading>
                      ) : (
                        <Heading level={3} variant="body-small" className={titleClass}>
                          {item.title}
                        </Heading>
                      )}
                      {renderTimestamp(item)}
                    </Inline>

                    {hasExpandable && isExpanded ? (
                      <Stack id={panelId} space={1} className="pt-1">
                        {item.description ? (
                          <Text variant="body-small" color="muted">
                            {item.description}
                          </Text>
                        ) : null}
                        {item.details ? <Box className="pt-1">{item.details}</Box> : null}
                      </Stack>
                    ) : null}

                    {item.meta ? <Box className="pt-1">{item.meta}</Box> : null}
                  </Stack>
                </Box>
              </ListItem>
            )
          }

          // Default vertical & milestone item layout
          return (
            <ListItem
              key={item.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex"
            >
              <Box className="flex w-full gap-3">
                <Stack space={0} align="center" className="shrink-0">
                  {indicator}
                  {!isLast ? (
                    <Box
                      aria-hidden="true"
                      className={cn('my-1.5 min-h-6 w-0.5 flex-1', connectorClasses[status])}
                    />
                  ) : null}
                </Stack>

                <Stack space={1} className={cn('min-w-0 flex-1', !isLast && 'pb-6')}>
                  <Inline space={2} align="baseline" className="justify-between">
                    <Heading level={3} variant="body-small" className={titleClass}>
                      {item.title}
                    </Heading>
                    {renderTimestamp(item)}
                  </Inline>

                  {item.description ? (
                    <Text variant="body-small" color="muted">
                      {item.description}
                    </Text>
                  ) : null}

                  {item.meta ? <Box className="pt-1">{item.meta}</Box> : null}
                </Stack>
              </Box>
            </ListItem>
          )
        })}
      </OrderedList>
    </Region>
  )
}

/** Step progress tracker built on top of `Timeline` that derives step statuses from index props. */
export function StepTracker({
  steps,
  currentStepIndex,
  errorStepIndex,
  orientation = 'horizontal',
  ariaLabel = 'Step progress',
  className,
}: StepTrackerProps) {
  const items: TimelineItem[] = steps.map((step, index) => {
    let status: TimelineStatus
    if (errorStepIndex !== undefined && index === errorStepIndex) {
      status = 'error'
    } else if (index < currentStepIndex) {
      status = 'completed'
    } else if (index === currentStepIndex) {
      status = 'current'
    } else {
      status = 'upcoming'
    }

    return {
      id: step.id,
      title: step.title,
      description: step.description,
      timestamp: step.timestamp,
      dateTime: step.dateTime,
      status,
    }
  })

  return (
    <Timeline
      items={items}
      orientation={orientation}
      ariaLabel={ariaLabel}
      className={className}
    />
  )
}
