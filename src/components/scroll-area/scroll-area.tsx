import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both'
export type ScrollAreaScrollbarVisibility = 'auto' | 'always'

export interface ScrollAreaProps {
  /** Scrollable content. */
  children: ReactNode
  /** Accessible label for the focusable scroll region (used when `labelledBy` is omitted). */
  label?: string
  /** ID of an external heading or label describing the scroll region. */
  labelledBy?: string
  /** Permitted scroll axes and matching custom scrollbars. */
  orientation?: ScrollAreaOrientation
  /** Controls whether scrollbars stay mounted or appear on overflow/interaction. */
  scrollbarVisibility?: ScrollAreaScrollbarVisibility
  /** Renders outer container border and surface background. */
  bordered?: boolean
  /** Optional CSS max-height (number in px or CSS length) to reserve stable height and avoid CLS. */
  maxHeight?: number | string
  className?: string
  viewportClassName?: string
}

const overflowClassMap: Record<ScrollAreaOrientation, string> = {
  vertical: 'overflow-y-auto overflow-x-hidden',
  horizontal: 'overflow-x-auto overflow-y-hidden',
  both: 'overflow-auto',
}

/**
 * Styled scrollable container built on Base UI ScrollArea with a keyboard-focusable
 * `region` viewport (`tabIndex={0}`) and high-contrast focus ring for WCAG 2.2 AA compliance.
 */
export function ScrollArea({
  children,
  label = 'Scrollable content',
  labelledBy,
  orientation = 'vertical',
  scrollbarVisibility = 'auto',
  bordered = true,
  maxHeight,
  className,
  viewportClassName,
}: ScrollAreaProps) {
  const showVertical = orientation === 'vertical' || orientation === 'both'
  const showHorizontal = orientation === 'horizontal' || orientation === 'both'
  const keepMounted = scrollbarVisibility === 'always'

  const viewportStyle: CSSProperties | undefined =
    maxHeight !== undefined
      ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }
      : undefined

  return (
    <ScrollAreaPrimitive.Root
      className={cn(
        'relative overflow-hidden',
        bordered && 'rounded-am-lg border border-am-border bg-am-surface',
        className,
      )}
    >
      <ScrollAreaPrimitive.Viewport
        tabIndex={0}
        role="region"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        style={viewportStyle}
        className={cn(
          'size-full overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-am-focus',
          overflowClassMap[orientation],
          viewportClassName,
        )}
      >
        <ScrollAreaPrimitive.Content className="min-w-0">{children}</ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>

      {showVertical ? (
        <ScrollAreaPrimitive.Scrollbar
          orientation="vertical"
          keepMounted={keepMounted}
          className="m-1 flex w-2 touch-none select-none rounded-am-full bg-am-surface-muted/70 p-0.5 transition-opacity data-[orientation=vertical]:w-2.5"
        >
          <ScrollAreaPrimitive.Thumb className="w-full flex-1 rounded-am-full bg-am-border transition-colors hover:bg-am-muted" />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}

      {showHorizontal ? (
        <ScrollAreaPrimitive.Scrollbar
          orientation="horizontal"
          keepMounted={keepMounted}
          className="m-1 flex h-2.5 touch-none select-none rounded-am-full bg-am-surface-muted/70 p-0.5 transition-opacity"
        >
          <ScrollAreaPrimitive.Thumb className="h-full flex-1 rounded-am-full bg-am-border transition-colors hover:bg-am-muted" />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}

      {orientation === 'both' ? (
        <ScrollAreaPrimitive.Corner className="bg-am-surface-muted" />
      ) : null}
    </ScrollAreaPrimitive.Root>
  )
}
