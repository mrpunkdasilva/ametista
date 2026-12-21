import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'
import { CloseIcon, InfoIcon } from '../icon'
import { cn } from '../../lib/cn'

export type RichTooltipSide = 'top' | 'bottom' | 'left' | 'right'
export type RichTooltipAlign = 'start' | 'center' | 'end'

export interface RichTooltipProps {
  /** Custom trigger element. When omitted, a default accessible info button is rendered. */
  trigger?: ReactElement
  /** Accessible label for the built-in info trigger button when `trigger` is omitted. */
  triggerLabel?: string
  /** Optional heading displayed inside the rich tooltip. */
  title?: string
  /** Optional secondary description below the heading. */
  description?: string
  /** Rich body content (text, lists, links, badges, or actions). */
  children: ReactNode
  /** Optional footer slot for actions or documentation links. */
  footer?: ReactNode
  /** Preferred side relative to the trigger. */
  side?: RichTooltipSide
  /** Alignment along the trigger edge. */
  align?: RichTooltipAlign
  /**
   * Opens on pointer hover/focus in addition to click.
   * Defaults to `false` (toggletip mode) for reliable keyboard, touch, and screen-reader access.
   */
  openOnHover?: boolean
  /** Hover open delay in milliseconds when `openOnHover` is enabled. */
  delay?: number
  /** Hover close delay in milliseconds when `openOnHover` is enabled. */
  closeDelay?: number
  /** Renders a dismiss button inside the popup. Defaults to `!openOnHover`. */
  showClose?: boolean
  /** Accessible label for the dismiss button. */
  closeLabel?: string
  /** Controlled open state. */
  open?: boolean
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void
  className?: string
}

/**
 * Accessible rich tooltip and toggletip built on Base UI Popover.
 * Supports structured content, interactive links/buttons, Escape dismissal,
 * and optional WCAG 1.4.13 compliant hoverable mode.
 */
export function RichTooltip({
  trigger,
  triggerLabel = 'More information',
  title,
  description,
  children,
  footer,
  side = 'top',
  align = 'center',
  openOnHover = false,
  delay = 200,
  closeDelay = 150,
  showClose,
  closeLabel = 'Close',
  open,
  defaultOpen,
  onOpenChange,
  className,
}: RichTooltipProps) {
  const shouldShowClose = showClose ?? !openOnHover

  return (
    <PopoverPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      {trigger ? (
        <PopoverPrimitive.Trigger
          render={trigger}
          openOnHover={openOnHover}
          delay={delay}
          closeDelay={closeDelay}
        />
      ) : (
        <PopoverPrimitive.Trigger
          aria-label={triggerLabel}
          openOnHover={openOnHover}
          delay={delay}
          closeDelay={closeDelay}
          className="inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-am-full border border-am-border bg-am-surface p-1 text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
        >
          <InfoIcon aria-hidden="true" className="size-4" />
        </PopoverPrimitive.Trigger>
      )}

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup
            className={cn(
              'w-[min(20rem,calc(100vw-2rem))] rounded-am-lg border border-am-border bg-am-surface p-3.5 text-sm text-am-foreground shadow-am-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
              className,
            )}
          >
            {(title || shouldShowClose) && (
              <div className="flex items-start justify-between gap-2">
                {title ? (
                  <PopoverPrimitive.Title className="m-0 text-sm font-semibold text-am-foreground">
                    {title}
                  </PopoverPrimitive.Title>
                ) : (
                  <span />
                )}
                {shouldShowClose ? (
                  <PopoverPrimitive.Close
                    aria-label={closeLabel}
                    className="-mt-1 -mr-1 inline-flex min-h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center rounded-am-sm text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
                  >
                    <CloseIcon aria-hidden="true" className="size-3.5" />
                  </PopoverPrimitive.Close>
                ) : null}
              </div>
            )}

            {description ? (
              <PopoverPrimitive.Description className="m-0 mt-1 text-xs text-am-muted">
                {description}
              </PopoverPrimitive.Description>
            ) : null}

            <div className={cn('text-sm text-am-foreground', (title || description) && 'mt-2')}>
              {children}
            </div>

            {footer ? (
              <div className="mt-3 border-t border-am-border pt-2.5 text-xs">{footer}</div>
            ) : null}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
