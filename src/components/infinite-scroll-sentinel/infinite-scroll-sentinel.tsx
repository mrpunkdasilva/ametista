import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { AlertCircleIcon, LoaderIcon } from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { Button } from '../button/button'

export interface InfiniteScrollSentinelProps {
  /** Whether additional items remain available to load. */
  hasMore: boolean
  /** Whether a load operation is currently in progress. */
  loading?: boolean
  /** Optional error message when the last load attempt failed. */
  error?: string | null
  /** Callback triggered when the sentinel intersects or the fallback button is activated. */
  onLoadMore: () => void | Promise<void>
  /** Optional retry callback used when `error` is present; falls back to `onLoadMore`. */
  onRetry?: () => void | Promise<void>
  /** Enables automatic IntersectionObserver triggering while visible. */
  autoLoad?: boolean
  /** Optional scroll container ref passed as the IntersectionObserver `root`. */
  rootRef?: RefObject<HTMLElement | null>
  /** Margin around the root bounding box used to pre-trigger loading. */
  rootMargin?: string
  /** Visibility threshold(s) at which the observer callback fires. */
  threshold?: number | number[]
  /** Disables both automatic observation and manual triggering. */
  disabled?: boolean
  /** Label for the manual fallback load-more button. */
  loadMoreLabel?: string
  /** Label displayed alongside the spinner while loading. */
  loadingLabel?: string
  /** Label for the retry button displayed when `error` is present. */
  retryLabel?: string
  /** Message displayed when `hasMore` is false. */
  endMessage?: string
  /** Whether to display `endMessage` once `hasMore` becomes false. */
  showEndMessage?: boolean
  /** Minimum height reserved for the sentinel container to prevent layout shifts (CLS). */
  minHeight?: number | string
  /** Accessible label for the sentinel status region. */
  ariaLabel?: string
  className?: string
}

/**
 * IntersectionObserver-driven pagination sentinel paired with an accessible manual fallback button.
 * Reserves vertical space across idle, loading, error, and end-of-list states to prevent CLS.
 */
export function InfiniteScrollSentinel({
  hasMore,
  loading = false,
  error = null,
  onLoadMore,
  onRetry,
  autoLoad = true,
  rootRef,
  rootMargin = '200px',
  threshold = 0,
  disabled = false,
  loadMoreLabel = 'Load more',
  loadingLabel = 'Loading more items...',
  retryLabel = 'Try again',
  endMessage = 'All items loaded.',
  showEndMessage = true,
  minHeight = 56,
  ariaLabel = 'Load more content',
  className,
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const onLoadMoreRef = useRef(onLoadMore)
  const inFlightRef = useRef(false)

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  useEffect(() => {
    if (!loading) {
      inFlightRef.current = false
    }
  }, [loading])

  const triggerLoadMore = useCallback(() => {
    if (!hasMore || loading || disabled || inFlightRef.current) return
    inFlightRef.current = true
    const result = onLoadMoreRef.current()
    if (result && typeof (result as Promise<void>).finally === 'function') {
      void (result as Promise<void>).finally(() => {
        inFlightRef.current = false
      })
    } else {
      queueMicrotask(() => {
        inFlightRef.current = false
      })
    }
  }, [disabled, hasMore, loading])

  useEffect(() => {
    if (!autoLoad || !hasMore || loading || Boolean(error) || disabled) return
    if (typeof IntersectionObserver === 'undefined') return

    const target = sentinelRef.current
    if (!target) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerLoadMore()
        }
      },
      {
        root: rootRef?.current ?? null,
        rootMargin,
        threshold,
      },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [autoLoad, disabled, error, hasMore, loading, rootMargin, rootRef, threshold, triggerLoadMore])

  const handleRetry = () => {
    if (disabled || loading) return
    const handler = onRetry ?? onLoadMore
    void handler()
  }

  const liveAnnouncement = loading ? loadingLabel : !hasMore && showEndMessage ? endMessage : ''

  return (
    <div
      ref={sentinelRef}
      role="region"
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      style={{ minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight }}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-2 py-3 text-center',
        className,
      )}
    >
      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-3 rounded-am-md border border-am-danger/40 bg-am-danger-surface px-4 py-2 text-sm text-am-danger"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{error}</span>
          </span>
          <Button variant="tertiary" size="sm" disabled={disabled || loading} onClick={handleRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : loading ? (
        <div className="inline-flex items-center gap-2 text-sm font-medium text-am-muted">
          <LoaderIcon
            aria-hidden="true"
            className="size-4 shrink-0 motion-safe:animate-spin text-am-primary"
          />
          <span>{loadingLabel}</span>
        </div>
      ) : hasMore ? (
        <Button variant="secondary" size="md" disabled={disabled} onClick={() => triggerLoadMore()}>
          {loadMoreLabel}
        </Button>
      ) : showEndMessage ? (
        <p className="m-0 text-xs font-medium text-am-muted">{endMessage}</p>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </VisuallyHidden>
    </div>
  )
}
