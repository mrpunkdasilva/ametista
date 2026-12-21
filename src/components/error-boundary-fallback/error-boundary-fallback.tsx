import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Button } from '../button/button'
import { AlertTriangleIcon, ChevronDownIcon, ChevronUpIcon, RotateCcwIcon } from '../icon'

const fallbackVariants = cva('flex w-full flex-col text-am-foreground', {
  variants: {
    variant: {
      card: 'gap-4 rounded-am-lg border border-am-danger/30 bg-am-surface p-6 shadow-am-sm',
      inline: 'gap-3 rounded-am-md border border-am-danger/30 bg-am-danger-surface/50 p-4',
      page: 'min-h-80 items-center justify-center gap-4 rounded-am-lg border border-am-border bg-am-surface px-6 py-12 text-center shadow-am-sm',
    },
  },
  defaultVariants: {
    variant: 'card',
  },
})

export interface ErrorBoundaryFallbackProps extends VariantProps<typeof fallbackVariants> {
  /** Unexpected error caught by an ErrorBoundary or recovery wrapper. */
  error?: unknown
  /** Standard ErrorBoundary reset callback invoked by the primary recovery button. */
  resetErrorBoundary?: () => void
  /** Alias for `resetErrorBoundary` when used outside `react-error-boundary`. */
  onRetry?: () => void
  /** Human-readable heading explaining what happened without jargon. */
  title?: string
  /** Clear, calm guidance explaining how the user can recover. */
  description?: string
  /** Label for the primary recovery button. */
  retryLabel?: string
  /** Optional secondary recovery action (for example, a navigation link or Home button). */
  secondaryAction?: ReactNode
  /** Reveals a collapsible technical error section for support or debugging. */
  showDetails?: boolean
  /** Label for the collapsible technical details toggle. */
  detailsLabel?: string
  /** Heading element level to preserve document outline hierarchy. */
  headingLevel?: 1 | 2 | 3
  /** Additional CSS classes for the root container. */
  className?: string
}

function formatErrorDetails(error: unknown): string | null {
  if (error === null || error === undefined) return null
  if (error instanceof Error) {
    return error.stack
      ? `${error.name}: ${error.message}\n${error.stack}`
      : `${error.name}: ${error.message}`
  }
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error, null, 2)
  } catch {
    return String(error)
  }
}

/**
 * Accessible recovery UI for unexpected component errors.
 * Announces failures immediately via `role="alert"`, offers one-click recovery,
 * and hides technical details behind progressive disclosure by default.
 */
export function ErrorBoundaryFallback({
  error,
  resetErrorBoundary,
  onRetry,
  title = 'Something went wrong',
  description = 'An unexpected error interrupted this section. You can try again or return to a safe view.',
  retryLabel = 'Try again',
  secondaryAction,
  showDetails = false,
  detailsLabel = 'Technical details',
  headingLevel = 2,
  variant = 'card',
  className,
}: ErrorBoundaryFallbackProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)

  const titleId = useId()
  const descriptionId = useId()
  const detailsId = useId()

  const handleRetry = resetErrorBoundary ?? onRetry
  const formattedDetails = showDetails ? formatErrorDetails(error) : null
  const isCentered = variant === 'page'
  const HeadingTag = `h${headingLevel}` as 'h1' | 'h2' | 'h3'

  return (
    <div
      role="alert"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={cn(fallbackVariants({ variant }), className)}
    >
      <div className={cn('flex gap-3', isCentered ? 'flex-col items-center' : 'items-start')}>
        <span
          aria-hidden="true"
          className={cn(
            'flex shrink-0 items-center justify-center rounded-am-full bg-am-danger-surface text-am-danger',
            variant === 'inline' ? 'size-9' : 'size-11',
          )}
        >
          <AlertTriangleIcon className={variant === 'inline' ? 'size-4' : 'size-5'} />
        </span>

        <div className={cn('flex flex-col gap-1', isCentered && 'max-w-md items-center')}>
          <HeadingTag
            id={titleId}
            className={cn(
              'font-semibold text-am-foreground',
              variant === 'inline' ? 'text-sm' : 'text-base',
            )}
          >
            {title}
          </HeadingTag>
          <p
            id={descriptionId}
            className={cn('text-am-muted', variant === 'inline' ? 'text-xs' : 'text-sm')}
          >
            {description}
          </p>
        </div>
      </div>

      {handleRetry || secondaryAction ? (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2',
            isCentered ? 'justify-center' : 'justify-start',
          )}
        >
          {handleRetry ? (
            <Button
              type="button"
              variant="primary"
              size={variant === 'inline' ? 'sm' : 'md'}
              onClick={handleRetry}
              startIcon={<RotateCcwIcon aria-hidden="true" className="size-4" />}
            >
              {retryLabel}
            </Button>
          ) : null}
          {secondaryAction}
        </div>
      ) : null}

      {formattedDetails ? (
        <div className={cn('flex flex-col gap-2', isCentered && 'w-full max-w-xl text-left')}>
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="inline-flex min-h-8 w-fit cursor-pointer items-center gap-1.5 rounded-am-sm px-2 py-1 text-xs font-medium text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
          >
            <span>{detailsLabel}</span>
            {detailsOpen ? (
              <ChevronUpIcon aria-hidden="true" className="size-3.5" />
            ) : (
              <ChevronDownIcon aria-hidden="true" className="size-3.5" />
            )}
          </button>

          {detailsOpen ? (
            <pre
              id={detailsId}
              className="max-h-48 overflow-auto rounded-am-md border border-am-border bg-am-surface-muted p-3 font-am-mono text-xs text-am-foreground"
            >
              <code>{formattedDetails}</code>
            </pre>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
