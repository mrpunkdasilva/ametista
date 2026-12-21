import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { GripVerticalIcon } from '../icon'
import { cn } from '../../lib/cn'

export type ResizablePanelOrientation = 'horizontal' | 'vertical'

export interface ResizablePanelProps {
  /** Content rendered in the primary (left or top) pane. */
  primary: ReactNode
  /** Content rendered in the secondary (right or bottom) pane. */
  secondary: ReactNode
  /** Layout axis of the split panes. `'horizontal'` places panes side by side. */
  orientation?: ResizablePanelOrientation
  /** Initial primary pane size percentage when uncontrolled (0-100). */
  defaultSize?: number
  /** Controlled primary pane size percentage (0-100). */
  size?: number
  /** Callback fired whenever the primary pane size percentage changes. */
  onResize?: (size: number) => void
  /** Minimum allowed primary pane size percentage. */
  minSize?: number
  /** Maximum allowed primary pane size percentage. */
  maxSize?: number
  /** Percentage step applied on Arrow key press. */
  step?: number
  /** Percentage step applied on Shift + Arrow key press. */
  largeStep?: number
  /** Accessible label for the resize separator handle. */
  handleLabel?: string
  /** Optional accessible region label for the primary pane. */
  primaryLabel?: string
  /** Optional accessible region label for the secondary pane. */
  secondaryLabel?: string
  /** Disables pointer and keyboard resizing. */
  disabled?: boolean
  className?: string
  primaryClassName?: string
  secondaryClassName?: string
}

function clampSize(value: number, min: number, max: number): number {
  const safeMin = Math.min(min, max)
  const safeMax = Math.max(min, max)
  return Math.min(safeMax, Math.max(safeMin, Math.round(value * 10) / 10))
}

/**
 * Keyboard-accessible split view with two resizable panes.
 * Implements the WAI-ARIA Window Splitter pattern alongside pointer dragging
 * and single-action reset (Enter or double-click) for WCAG 2.5.7 compliance.
 */
export function ResizablePanel({
  primary,
  secondary,
  orientation = 'horizontal',
  defaultSize = 50,
  size,
  onResize,
  minSize = 20,
  maxSize = 80,
  step = 5,
  largeStep = 15,
  handleLabel = 'Resize panels',
  primaryLabel,
  secondaryLabel,
  disabled = false,
  className,
  primaryClassName,
  secondaryClassName,
}: ResizablePanelProps) {
  const initialClamped = clampSize(defaultSize, minSize, maxSize)
  const [internalSize, setInternalSize] = useState(initialClamped)
  const [isDragging, setIsDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const primaryId = useId()
  const secondaryId = useId()

  const isControlled = size !== undefined
  const currentSize = clampSize(isControlled ? size : internalSize, minSize, maxSize)
  const isHorizontalLayout = orientation === 'horizontal'

  const commitSize = useCallback(
    (next: number) => {
      if (disabled) return
      const clamped = clampSize(next, minSize, maxSize)
      if (!isControlled) {
        setInternalSize(clamped)
      }
      onResize?.(clamped)
    },
    [disabled, isControlled, maxSize, minSize, onResize],
  )

  useEffect(() => {
    if (!isDragging) return

    const handlePointerMove = (event: PointerEvent) => {
      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const ratio = isHorizontalLayout
        ? ((event.clientX - rect.left) / rect.width) * 100
        : ((event.clientY - rect.top) / rect.height) * 100

      commitSize(ratio)
    }

    const handlePointerEnd = () => {
      setIsDragging(false)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerEnd)
    window.addEventListener('pointercancel', handlePointerEnd)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerEnd)
      window.removeEventListener('pointercancel', handlePointerEnd)
    }
  }, [commitSize, isDragging, isHorizontalLayout])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return

    const delta = event.shiftKey ? largeStep : step
    const decreaseKey = isHorizontalLayout ? 'ArrowLeft' : 'ArrowUp'
    const increaseKey = isHorizontalLayout ? 'ArrowRight' : 'ArrowDown'

    switch (event.key) {
      case decreaseKey:
        event.preventDefault()
        commitSize(currentSize - delta)
        break
      case increaseKey:
        event.preventDefault()
        commitSize(currentSize + delta)
        break
      case 'Home':
        event.preventDefault()
        commitSize(minSize)
        break
      case 'End':
        event.preventDefault()
        commitSize(maxSize)
        break
      case 'Enter':
        event.preventDefault()
        commitSize(defaultSize)
        break
    }
  }

  return (
    <div
      ref={containerRef}
      data-orientation={orientation}
      className={cn(
        'flex w-full overflow-hidden rounded-am-lg border border-am-border bg-am-surface',
        isHorizontalLayout ? 'flex-row' : 'flex-col',
        isDragging && 'select-none',
        className,
      )}
    >
      <div
        id={primaryId}
        role={primaryLabel ? 'region' : undefined}
        aria-label={primaryLabel}
        style={{ flexBasis: `${currentSize}%` }}
        className={cn('min-h-0 min-w-0 shrink-0 grow-0 overflow-auto', primaryClassName)}
      >
        {primary}
      </div>

      {/* WAI-ARIA Window Splitter: focusable separator with keyboard & pointer support */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        role="separator"
        tabIndex={disabled ? -1 : 0}
        aria-label={handleLabel}
        aria-orientation={isHorizontalLayout ? 'vertical' : 'horizontal'}
        aria-valuenow={currentSize}
        aria-valuemin={minSize}
        aria-valuemax={maxSize}
        aria-controls={`${primaryId} ${secondaryId}`}
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={(event) => {
          if (disabled) return
          event.preventDefault()
          setIsDragging(true)
        }}
        onDoubleClick={() => commitSize(defaultSize)}
        className={cn(
          'relative flex shrink-0 items-center justify-center bg-am-surface-muted transition-colors focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-am-focus',
          isHorizontalLayout
            ? 'min-h-6 w-6 cursor-col-resize border-x border-am-border'
            : 'h-6 min-w-6 cursor-row-resize border-y border-am-border',
          !disabled && 'hover:bg-am-secondary',
          isDragging && 'bg-am-secondary',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <GripVerticalIcon
          aria-hidden="true"
          className={cn(
            'size-4 text-am-muted',
            !isHorizontalLayout && 'rotate-90',
            isDragging && 'text-am-secondary-fg',
          )}
        />
      </div>

      <div
        id={secondaryId}
        role={secondaryLabel ? 'region' : undefined}
        aria-label={secondaryLabel}
        className={cn('min-h-0 min-w-0 flex-1 overflow-auto', secondaryClassName)}
      >
        {secondary}
      </div>
    </div>
  )
}
