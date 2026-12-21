import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card'
import { useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface HoverCardProps {
  /** Trigger element that opens the preview card on hover or keyboard focus. */
  trigger: ReactElement
  /** Optional heading rendered inside the preview card. */
  title?: ReactNode
  /** Optional subtitle or supporting description rendered below the title. */
  description?: ReactNode
  /** Preview content rendered inside the card surface. */
  children: ReactNode
  /** Preferred side relative to the trigger element. */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Preferred alignment relative to the trigger element. */
  align?: 'start' | 'center' | 'end'
  /** Offset distance in pixels between the trigger and the card. */
  sideOffset?: number
  /** Delay in milliseconds before opening on hover or focus. */
  openDelay?: number
  /** Delay in milliseconds before closing after pointer or focus leaves. */
  closeDelay?: number
  /** Controlled open state. */
  open?: boolean
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Optional accessible label for the preview region when no `title` is provided. */
  ariaLabel?: string
  /** Optional class name for the popup surface. */
  className?: string
}

/**
 * Accessible preview card triggered on pointer hover and keyboard focus.
 * Built on Base UI PreviewCard with safe-polygon pointer tolerance, Escape dismissal,
 * and compositor-only open/close transitions.
 */
export function HoverCard({
  trigger,
  title,
  description,
  children,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  openDelay = 250,
  closeDelay = 150,
  open,
  defaultOpen,
  onOpenChange,
  ariaLabel,
  className,
}: HoverCardProps) {
  const titleId = useId()
  const descriptionId = useId()
  const hasRegionLabel = Boolean(title || ariaLabel)

  return (
    <PreviewCardPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      <PreviewCardPrimitive.Trigger render={trigger} delay={openDelay} closeDelay={closeDelay} />
      <PreviewCardPrimitive.Portal>
        <PreviewCardPrimitive.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          className="z-50"
        >
          <PreviewCardPrimitive.Popup
            role={hasRegionLabel ? 'region' : undefined}
            aria-label={ariaLabel}
            aria-labelledby={!ariaLabel && title ? titleId : undefined}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(
              'w-[min(22rem,calc(100vw-2rem))] origin-(--transform-origin) rounded-am-lg border border-am-border bg-am-surface p-4 text-am-foreground shadow-am-md transition-[opacity,transform] duration-150 ease-out',
              'data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
              className,
            )}
          >
            {title ? (
              <p id={titleId} className="m-0 text-sm font-semibold text-am-foreground">
                {title}
              </p>
            ) : null}
            {description ? (
              <p id={descriptionId} className="mt-1 text-xs text-am-muted">
                {description}
              </p>
            ) : null}
            <div className={cn('text-sm text-am-foreground', (title || description) && 'mt-2.5')}>
              {children}
            </div>
          </PreviewCardPrimitive.Popup>
        </PreviewCardPrimitive.Positioner>
      </PreviewCardPrimitive.Portal>
    </PreviewCardPrimitive.Root>
  )
}
