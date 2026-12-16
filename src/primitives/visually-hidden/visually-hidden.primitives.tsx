import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLSpanElement> {
  /** When true, the element becomes visible when focused (useful for skip links). */
  focusable?: boolean
}

/**
 * Accessibility primitive that hides content visually while keeping it available to screen readers.
 */
export function VisuallyHidden({
  focusable = false,
  className,
  children,
  ...props
}: VisuallyHiddenProps) {
  return (
    <span
      className={cn(
        'sr-only',
        focusable &&
          'focus-within:not-sr-only focus-within:fixed focus-within:top-4 focus-within:left-4 focus-within:z-50 focus-within:rounded-am-md focus-within:bg-am-surface focus-within:px-4 focus-within:py-2 focus-within:shadow-am-md',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
