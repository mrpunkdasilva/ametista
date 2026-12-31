import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { ChevronDownIcon, ChevronUpIcon } from '../icon'

const expandableTextVariants = cva('text-am-foreground break-words', {
  variants: {
    size: {
      sm: 'text-xs leading-5',
      md: 'text-sm leading-6',
      lg: 'text-base leading-7',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

export interface ExpandableTextProps extends VariantProps<typeof expandableTextVariants> {
  /** Text string to display and truncate when collapsed. */
  text?: string
  /** Alternative rich content or string children to display and clamp when collapsed. */
  children?: ReactNode
  /** Maximum number of visible lines when collapsed (via CSS line-clamp). */
  lines?: number
  /** Optional deterministic character limit when truncating plain text. */
  maxChars?: number
  /** Controlled expanded state. */
  expanded?: boolean
  /** Initial expanded state when uncontrolled. */
  defaultExpanded?: boolean
  /** Callback fired when the expanded state toggles. */
  onExpandedChange?: (expanded: boolean) => void
  /** Label shown on the toggle button while collapsed. */
  readMoreLabel?: string
  /** Label shown on the toggle button while expanded. */
  readLessLabel?: string
  /** Forces the Read more/less toggle to remain visible regardless of text length. */
  alwaysShowToggle?: boolean
  /** Additional CSS classes for the outer wrapper. */
  className?: string
}

function truncateByChars(value: string, maxChars: number): string {
  if (value.length <= maxChars) return value
  const slice = value.slice(0, maxChars).trimEnd()
  const lastSpace = slice.lastIndexOf(' ')
  const cleanCut = lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice
  return `${cleanCut}...`
}

/**
 * Truncated text block with an accessible Read more / Read less toggle.
 * Supports both CSS line-clamping and deterministic character truncation with `aria-expanded`
 * and `aria-controls` wiring.
 */
export function ExpandableText({
  text,
  children,
  lines = 3,
  maxChars,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  readMoreLabel = 'Read more',
  readLessLabel = 'Read less',
  alwaysShowToggle = false,
  size = 'md',
  className,
}: ExpandableTextProps) {
  const contentId = useId()
  const contentRef = useRef<HTMLDivElement | null>(null)

  const [isExpanded, setIsExpanded] = useControllableState<boolean>({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  })

  const plainText = text !== undefined ? text : typeof children === 'string' ? children : null

  const initialTruncatable = (() => {
    if (alwaysShowToggle) return true
    if (maxChars !== undefined && plainText !== null) {
      return plainText.length > maxChars
    }
    if (plainText !== null) {
      return plainText.length > lines * 65
    }
    return true
  })()

  const [isTruncatable, setIsTruncatable] = useState(initialTruncatable)

  useEffect(() => {
    if (alwaysShowToggle) {
      setIsTruncatable(true)
      return
    }

    if (maxChars !== undefined && plainText !== null) {
      setIsTruncatable(plainText.length > maxChars)
      return
    }

    const element = contentRef.current
    if (!element) return

    const measure = () => {
      if (isExpanded) return
      if (element.clientHeight > 0) {
        setIsTruncatable(element.scrollHeight > element.clientHeight + 1)
      } else if (plainText !== null) {
        setIsTruncatable(plainText.length > lines * 65)
      }
    }

    measure()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [alwaysShowToggle, isExpanded, lines, maxChars, plainText])

  const shouldClampLines = !isExpanded && maxChars === undefined && lines > 0
  const clampStyle: CSSProperties | undefined = shouldClampLines
    ? {
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: lines,
        overflow: 'hidden',
      }
    : undefined

  const renderedContent =
    plainText !== null
      ? !isExpanded && maxChars !== undefined
        ? truncateByChars(plainText, maxChars)
        : plainText
      : children

  const showButton = alwaysShowToggle || isTruncatable || isExpanded

  return (
    <div className={cn('flex flex-col items-start gap-1.5', className)}>
      <div
        id={contentId}
        ref={contentRef}
        style={clampStyle}
        data-expanded={isExpanded ? 'true' : 'false'}
        className={expandableTextVariants({ size })}
      >
        {renderedContent}
      </div>

      {showButton ? (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-am-sm px-1.5 py-1 text-xs font-semibold text-am-primary transition-colors hover:bg-am-surface-selected hover:text-am-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
        >
          <span>{isExpanded ? readLessLabel : readMoreLabel}</span>
          {isExpanded ? (
            <ChevronUpIcon aria-hidden="true" className="size-3.5 shrink-0" />
          ) : (
            <ChevronDownIcon aria-hidden="true" className="size-3.5 shrink-0" />
          )}
        </button>
      ) : null}
    </div>
  )
}
