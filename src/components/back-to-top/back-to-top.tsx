import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useState, type RefObject } from 'react'
import { ArrowUpIcon } from '../icon'
import { usePressMotion } from '../motion/interactions'
import { prefersReducedMotion } from '../motion/presets'
import { cn } from '../../lib/cn'

const backToTopVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-am-full font-semibold shadow-am-md transition-[background-color,border-color,color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-am-primary text-am-primary-fg hover:bg-am-primary-hover',
        secondary:
          'border border-am-border bg-am-secondary text-am-secondary-fg hover:bg-am-secondary-hover',
        surface:
          'border border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
      },
      placement: {
        'bottom-right': 'fixed right-6 bottom-6 z-40',
        'bottom-left': 'fixed bottom-6 left-6 z-40',
        inline: 'relative',
      },
      showLabel: {
        true: 'min-h-11 px-4 py-2 text-sm',
        false: 'size-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      placement: 'bottom-right',
      showLabel: false,
    },
  },
)

export interface BackToTopProps extends Omit<VariantProps<typeof backToTopVariants>, 'showLabel'> {
  /** Vertical scroll threshold (in px) before showing the button. */
  threshold?: number
  /** Forces the button to remain visible regardless of scroll position. */
  alwaysVisible?: boolean
  /** Accessible button label, also rendered visually when `showLabel` is true. */
  label?: string
  /** Displays the `label` text beside the upward arrow icon. */
  showLabel?: boolean
  /** Optional scrollable container ref. Defaults to the browser `window`. */
  targetRef?: RefObject<HTMLElement | null>
  /** Optional element ID to receive focus after scrolling back to the top. */
  focusTargetId?: string
  /** Callback invoked after triggering scroll to top. */
  onBackToTop?: () => void
  className?: string
}

/**
 * Accessible smooth scroll-to-top button with reduced-motion support,
 * optional focus restoration, and 44x44px minimum touch targets.
 */
export function BackToTop({
  threshold = 300,
  alwaysVisible = false,
  label = 'Back to top',
  showLabel = false,
  variant = 'primary',
  placement = 'bottom-right',
  targetRef,
  focusTargetId,
  onBackToTop,
  className,
}: BackToTopProps) {
  const [scrolledPast, setScrolledPast] = useState(false)
  const { ref, pressProps } = usePressMotion<HTMLButtonElement>(false)

  useEffect(() => {
    if (alwaysVisible) return

    const container = targetRef?.current
    const readScrollTop = () => {
      if (container) return container.scrollTop
      return typeof window !== 'undefined' ? window.scrollY : 0
    }

    const handleScroll = () => {
      setScrolledPast(readScrollTop() >= threshold)
    }

    handleScroll()

    const scrollTarget = container ?? (typeof window !== 'undefined' ? window : null)
    if (!scrollTarget) return

    scrollTarget.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll)
    }
  }, [alwaysVisible, targetRef, threshold])

  const isVisible = alwaysVisible || scrolledPast
  if (!isVisible) return null

  const handleClick = () => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    const container = targetRef?.current

    if (container) {
      container.scrollTo?.({ top: 0, behavior })
    } else if (typeof window !== 'undefined') {
      window.scrollTo?.({ top: 0, behavior })
    }

    if (focusTargetId && typeof document !== 'undefined') {
      const focusTarget = document.getElementById(focusTargetId)
      if (focusTarget) {
        if (focusTarget.getAttribute('tabindex') === null && focusTarget.tabIndex < 0) {
          focusTarget.setAttribute('tabindex', '-1')
        }
        focusTarget.focus({ preventScroll: true })
      }
    }

    onBackToTop?.()
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      onClick={handleClick}
      {...pressProps}
      className={cn(backToTopVariants({ variant, placement, showLabel }), className)}
    >
      <ArrowUpIcon aria-hidden="true" className="size-5 shrink-0" />
      {showLabel ? <span>{label}</span> : null}
    </button>
  )
}
