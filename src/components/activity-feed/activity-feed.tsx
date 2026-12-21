import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Avatar } from '../avatar/avatar'
import { Badge } from '../badge/badge'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  BotIcon,
  CheckCircleIcon,
  HistoryIcon,
  InfoIcon,
  LoaderIcon,
  SparklesIcon,
} from '../icon'
import { Skeleton } from '../skeleton/skeleton'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type ActivityFeedCategory = 'default' | 'info' | 'success' | 'warning' | 'danger' | 'ai'
export type ActivityFeedVariant = 'default' | 'compact' | 'audit'

export interface ActivityFeedActor {
  /** Human-readable name of the user, system, or AI assistant. */
  name: string
  /** Optional avatar image URL. */
  avatarSrc?: string
  /** Optional initials shown when no avatar image is provided. */
  avatarInitials?: string
  /** Marks the actor as an AI assistant or automated agent. */
  isAgent?: boolean
  /** Optional human role label (e.g., "Reviewer", "Assistant"). */
  roleLabel?: string
}

export interface ActivityFeedItem {
  /** Unique identifier for the feed event. */
  id: string
  /** Person or assistant responsible for the event. */
  actor?: ActivityFeedActor
  /** Clear human-readable verb describing what happened. */
  action: string
  /** Optional affected resource or artifact name. */
  target?: string
  /** Optional URL to inspect the affected resource (linked on `target` only). */
  href?: string
  /** Optional supporting summary or audit note. */
  description?: string
  /** Human-readable timestamp text. */
  timestamp: string
  /** Machine-readable ISO timestamp for `<time dateTime>`. */
  dateTime?: string
  /** Semantic category used for icon and surface styling. */
  category?: ActivityFeedCategory
  /** Custom icon replacing the default category icon. */
  icon?: ReactNode
  /** Optional trailing metadata or reversible action slot (e.g., Undo button or Badge). */
  meta?: ReactNode
}

const categoryBadgeTone: Record<ActivityFeedCategory, string> = {
  default: 'border-am-border bg-am-surface-muted text-am-muted',
  info: 'border-am-border bg-am-secondary text-am-secondary-fg',
  success: 'border-am-success/30 bg-am-success-surface text-am-success',
  warning: 'border-am-warning/30 bg-am-warning-surface text-am-warning',
  danger: 'border-am-danger/30 bg-am-danger-surface text-am-danger',
  ai: 'border-am-primary/30 bg-am-secondary text-am-secondary-fg',
}

const categoryStatusLabel: Record<ActivityFeedCategory, string | null> = {
  default: null,
  info: 'Update',
  success: 'Completed',
  warning: 'Needs review',
  danger: 'Attention',
  ai: 'Assistant',
}

const activityFeedVariants = cva(
  'flex flex-col rounded-am-lg border border-am-border bg-am-surface',
  {
    variants: {
      variant: {
        default: 'p-4',
        compact: 'p-3',
        audit: 'p-4 shadow-am-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface ActivityFeedProps extends VariantProps<typeof activityFeedVariants> {
  /** Chronological list of events to display. */
  items: readonly ActivityFeedItem[]
  /** Optional visible heading for the feed. */
  title?: string
  /** Semantic heading level when `title` is provided. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Accessible label for the feed region landmark. */
  label?: string
  /** Shows zero-CLS skeleton placeholders while initial items load. */
  loading?: boolean
  /** Number of skeleton rows rendered while `loading` is true. */
  skeletonCount?: number
  /** Message shown when `items` is empty and not loading. */
  emptyMessage?: string
  /** Whether older entries are available to load. */
  hasMore?: boolean
  /** Loading state for incremental pagination. */
  loadingMore?: boolean
  /** Callback to load additional entries. */
  onLoadMore?: () => void
  /** Label for the load-more button. */
  loadMoreLabel?: string
  /** Optional polite screen-reader announcement for newly streamed events. */
  liveAnnouncement?: string
  /** Enables `content-visibility: auto` on feed items for long streams. */
  optimizeOffscreen?: boolean
  className?: string
}

function CategoryIcon({ category }: { category: ActivityFeedCategory }) {
  switch (category) {
    case 'info':
      return <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
    case 'success':
      return <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0" />
    case 'warning':
      return <AlertTriangleIcon aria-hidden="true" className="size-4 shrink-0" />
    case 'danger':
      return <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
    case 'ai':
      return <SparklesIcon aria-hidden="true" className="size-4 shrink-0" />
    default:
      return <HistoryIcon aria-hidden="true" className="size-4 shrink-0" />
  }
}

/**
 * Chronological event and audit stream list supporting human and AI assistant activity,
 * semantic timestamps, zero-CLS loading skeletons, and non-interruptive live announcements.
 */
export function ActivityFeed({
  items,
  title,
  headingLevel = 'h2',
  label = 'Activity feed',
  variant = 'default',
  loading = false,
  skeletonCount = 3,
  emptyMessage = 'No activity recorded yet.',
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  loadMoreLabel = 'Load older activity',
  liveAnnouncement,
  optimizeOffscreen = true,
  className,
}: ActivityFeedProps) {
  const Heading = headingLevel
  const isCompact = variant === 'compact'
  const isAudit = variant === 'audit'

  return (
    <section
      aria-label={title ? undefined : label}
      aria-busy={loading || loadingMore || undefined}
      className={cn(activityFeedVariants({ variant }), className)}
    >
      {title ? (
        <header className="mb-3 flex items-center justify-between gap-2 border-b border-am-border pb-2.5">
          <Heading className="m-0 text-sm font-semibold text-am-foreground">{title}</Heading>
          <span className="text-xs text-am-muted">
            {items.length} {items.length === 1 ? 'event' : 'events'}
          </span>
        </header>
      ) : null}

      {loading ? (
        <div aria-hidden="true" className="flex flex-col gap-3">
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <div
              key={index}
              className="flex min-h-14 items-start gap-3 rounded-am-md border border-am-border/60 p-2.5"
            >
              <Skeleton variant="circle" width={32} height={32} />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton variant="text" lines={2} height={12} />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-am-md border border-dashed border-am-border bg-am-surface-muted/50 px-4 py-6 text-center">
          <HistoryIcon aria-hidden="true" className="size-5 text-am-muted" />
          <p className="m-0 text-sm text-am-muted">{emptyMessage}</p>
        </div>
      ) : (
        <ol className="m-0 flex list-none flex-col p-0">
          {items.map((item, index) => {
            const category = item.category ?? 'default'
            const isLast = index === items.length - 1
            const statusText = categoryStatusLabel[category]

            return (
              <li
                key={item.id}
                style={
                  optimizeOffscreen
                    ? { contentVisibility: 'auto', containIntrinsicSize: 'auto 68px' }
                    : undefined
                }
                className={cn(
                  'relative flex items-start gap-3',
                  !isLast && (isCompact ? 'pb-3' : 'pb-4'),
                )}
              >
                <div className="flex shrink-0 flex-col items-center self-stretch">
                  {item.actor?.avatarSrc || item.actor?.avatarInitials ? (
                    <Avatar
                      src={item.actor.avatarSrc}
                      alt={item.actor.name}
                      initials={item.actor.avatarInitials}
                      size="sm"
                    />
                  ) : (
                    <span
                      className={cn(
                        'inline-flex size-8 shrink-0 items-center justify-center rounded-am-full border',
                        categoryBadgeTone[category],
                      )}
                    >
                      {item.icon ??
                        (item.actor?.isAgent ? (
                          <BotIcon aria-hidden="true" className="size-4 shrink-0" />
                        ) : (
                          <CategoryIcon category={category} />
                        ))}
                    </span>
                  )}

                  {!isLast ? (
                    <span aria-hidden="true" className="mt-1.5 w-px flex-1 bg-am-border" />
                  ) : null}
                </div>

                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-1',
                    isAudit &&
                      'rounded-am-md border border-am-border/70 bg-am-surface-muted/35 p-3',
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="m-0 text-sm leading-snug text-am-foreground">
                      {item.actor ? (
                        <span className="font-semibold text-am-foreground">{item.actor.name} </span>
                      ) : null}
                      {item.actor?.isAgent ? (
                        <Badge tone="primary" className="mr-1.5 align-middle">
                          <BotIcon aria-hidden="true" className="size-3" />
                          <span>{item.actor.roleLabel ?? 'AI Assistant'}</span>
                        </Badge>
                      ) : item.actor?.roleLabel ? (
                        <Badge tone="neutral" className="mr-1.5 align-middle">
                          {item.actor.roleLabel}
                        </Badge>
                      ) : null}
                      <span>{item.action}</span>
                      {item.target ? (
                        <>
                          {' '}
                          {item.href ? (
                            <a
                              href={item.href}
                              className="font-semibold text-am-primary underline-offset-4 hover:underline"
                            >
                              {item.target}
                            </a>
                          ) : (
                            <span className="font-semibold text-am-foreground">{item.target}</span>
                          )}
                        </>
                      ) : null}
                    </p>

                    <div className="flex shrink-0 items-center gap-2">
                      {isAudit && statusText ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-am-full border px-2 py-0.5 text-[11px] font-medium',
                            categoryBadgeTone[category],
                          )}
                        >
                          <CategoryIcon category={category} />
                          <span>{statusText}</span>
                        </span>
                      ) : null}
                      <time
                        dateTime={item.dateTime}
                        className="text-xs whitespace-nowrap text-am-muted"
                      >
                        {item.timestamp}
                      </time>
                    </div>
                  </div>

                  {item.description ? (
                    <p className="m-0 text-xs leading-relaxed text-am-muted">{item.description}</p>
                  ) : null}

                  {item.meta ? <div className="pt-1">{item.meta}</div> : null}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {hasMore && onLoadMore && !loading ? (
        <div className="mt-3 flex justify-center border-t border-am-border pt-3">
          <button
            type="button"
            disabled={loadingMore}
            aria-busy={loadingMore || undefined}
            onClick={onLoadMore}
            className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-am-md border border-am-border bg-am-surface px-3.5 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-55"
          >
            {loadingMore ? (
              <LoaderIcon aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
            ) : null}
            <span>{loadingMore ? 'Loading...' : loadMoreLabel}</span>
          </button>
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement ?? (loading ? 'Loading activity' : '')}
      </VisuallyHidden>
    </section>
  )
}
