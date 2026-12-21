import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface SkipLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'children'
> {
  /** ID of the landmark element to jump to (generates `href="#<targetId>"` when `href` is omitted). */
  targetId?: string
  /** Explicit destination href (overrides `#${targetId}`). */
  href?: string
  /** Visible link label shown when focused. */
  label?: ReactNode
  /** Alternative slot for custom link content. */
  children?: ReactNode
  /** Programmatically moves keyboard focus to the target landmark on click. */
  focusTarget?: boolean
}

/**
 * WCAG 2.2 AA skip-to-main-content link. Visually hidden until keyboard-focused,
 * positioned fixedly on focus to guarantee zero Cumulative Layout Shift (CLS).
 */
export function SkipLink({
  targetId = 'main-content',
  href,
  label = 'Skip to main content',
  children,
  focusTarget = true,
  className,
  onClick,
  ...props
}: SkipLinkProps) {
  const resolvedHref = href ?? `#${targetId}`
  const content = children ?? label

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || !focusTarget) return

    if (typeof document === 'undefined' || !resolvedHref.startsWith('#')) return
    const id = resolvedHref.slice(1)
    if (!id) return

    const target = document.getElementById(id)
    if (!target) return

    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
      target.setAttribute('tabindex', '-1')
    }
    target.focus({ preventScroll: false })
    target.scrollIntoView({ block: 'start' })
  }

  return (
    <a
      href={resolvedHref}
      onClick={handleClick}
      className={cn(
        'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:justify-center focus:rounded-am-md focus:bg-am-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-am-primary-fg focus:shadow-am-md focus:outline-2 focus:outline-offset-2 focus:outline-am-focus',
        className,
      )}
      {...props}
    >
      {content}
    </a>
  )
}
