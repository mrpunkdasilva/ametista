import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'
import { CloseIcon, LoaderIcon } from '../icon'

const overlayBackdropVariants = cva(
  'absolute inset-0 z-10 flex items-center justify-center p-4 transition-opacity duration-200',
  {
    variants: {
      variant: {
        translucent: 'bg-am-surface/75',
        frosted: 'bg-am-surface/65 backdrop-blur-xs',
        minimal: 'bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'translucent',
    },
  },
)

const spinnerSizeClasses = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
} as const

export type LoadingOverlaySpinnerSize = keyof typeof spinnerSizeClasses

export interface LoadingOverlayProps extends VariantProps<typeof overlayBackdropVariants> {
  /** Controls visibility of the scoped overlay and sets `aria-busy` on the region. */
  loading: boolean
  /** Scoped content wrapped by the overlay without layout shift. */
  children?: ReactNode
  /** Visible and screen-reader status label shown while loading. */
  label?: string
  /** Optional secondary latency explanation (e.g., for tasks over 1-10s). */
  detail?: string
  /** Optional callback enabling a non-blocking cancel action inside the overlay pill. */
  onCancel?: () => void
  /** Accessible label for the optional cancel button. */
  cancelLabel?: string
  /** Spinner icon size. */
  spinnerSize?: LoadingOverlaySpinnerSize
  /** Reserves minimum height when wrapping empty or dynamic regions to prevent CLS. */
  minHeight?: number | string
  /** When true, marks the scoped children `inert` and blocks pointer interaction inside this container only. */
  blockInteraction?: boolean
  className?: string
  overlayClassName?: string
}

/**
 * Scoped, non-blocking loading overlay with `aria-busy` state, zero-CLS absolute positioning,
 * optional cancellation, and non-interruptive `aria-live="polite"` announcements.
 */
export function LoadingOverlay({
  loading,
  children,
  label = 'Loading...',
  detail,
  onCancel,
  cancelLabel = 'Cancel',
  variant = 'translucent',
  spinnerSize = 'md',
  minHeight,
  blockInteraction = false,
  className,
  overlayClassName,
}: LoadingOverlayProps) {
  const announcement = loading ? (detail ? `${label} ${detail}` : label) : ''

  return (
    <div
      className={cn('relative rounded-am-lg', className)}
      style={minHeight !== undefined ? { minHeight } : undefined}
    >
      <div
        aria-busy={loading}
        inert={loading && blockInteraction ? true : undefined}
        className={cn(
          'transition-opacity duration-200',
          loading && variant === 'minimal' ? 'opacity-60' : undefined,
        )}
      >
        {children}
      </div>

      {loading ? (
        <div
          className={cn(
            overlayBackdropVariants({ variant }),
            blockInteraction ? 'pointer-events-auto' : 'pointer-events-none',
            overlayClassName,
          )}
        >
          <div className="pointer-events-auto flex max-w-xs flex-col items-center gap-2 rounded-am-lg border border-am-border bg-am-surface px-4 py-3 text-center text-am-foreground shadow-am-md">
            <div className="flex items-center gap-2.5">
              <LoaderIcon
                aria-hidden="true"
                className={cn(
                  'shrink-0 text-am-primary motion-safe:animate-spin',
                  spinnerSizeClasses[spinnerSize],
                )}
              />
              <span className="text-sm font-medium">{label}</span>
            </div>

            {detail ? <p className="m-0 text-xs text-am-muted">{detail}</p> : null}

            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-am-md border border-am-border bg-am-surface-muted px-3 py-1 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
              >
                <CloseIcon aria-hidden="true" className="size-3.5" />
                <span>{cancelLabel}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </div>
  )
}
