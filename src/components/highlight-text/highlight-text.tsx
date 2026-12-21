import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, Fragment, useMemo, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export const highlightMarkVariants = cva(
  'rounded-am-sm px-0.5 font-semibold box-decoration-clone',
  {
    variants: {
      variant: {
        warning: 'bg-am-warning-surface text-am-warning ring-1 ring-inset ring-am-warning/30',
        primary: 'bg-am-secondary text-am-secondary-fg ring-1 ring-inset ring-am-primary/30',
        subtle: 'bg-am-surface-muted text-am-foreground ring-1 ring-inset ring-am-border',
      },
    },
    defaultVariants: {
      variant: 'warning',
    },
  },
)

export type HighlightTextVariant = NonNullable<
  VariantProps<typeof highlightMarkVariants>['variant']
>

export interface HighlightTextProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'children'>,
    VariantProps<typeof highlightMarkVariants> {
  /** Full source text to inspect for matching substrings. */
  text: string
  /** Search query string or array of query strings to highlight with `<mark>`. */
  query: string | readonly string[]
  /** Enables case-sensitive matching. Defaults to `false`. */
  caseSensitive?: boolean
  /** Restricts matches to whole word boundaries. Defaults to `false`. */
  wholeWord?: boolean
  /** Semantic wrapper element. Defaults to `'span'`. */
  as?: 'span' | 'p' | 'div'
  /** Additional classes applied to each rendered `<mark>` element. */
  markClassName?: string
}

interface TextSegment {
  text: string
  highlighted: boolean
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildSegments(
  text: string,
  query: string | readonly string[],
  caseSensitive: boolean,
  wholeWord: boolean,
): TextSegment[] {
  if (!text) return []

  const rawTerms = Array.isArray(query) ? query : [query]
  const uniqueTerms = Array.from(
    new Set(rawTerms.map((term) => term.trim()).filter((term) => term.length > 0)),
  ).sort((a, b) => b.length - a.length)

  if (uniqueTerms.length === 0) {
    return [{ text, highlighted: false }]
  }

  const pattern = uniqueTerms.map(escapeRegExp).join('|')
  const source = wholeWord ? `\\b(?:${pattern})\\b` : `(?:${pattern})`
  const regex = new RegExp(source, caseSensitive ? 'g' : 'gi')

  const segments: TextSegment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    const matchedText = match[0]
    if (matchedText.length === 0) {
      regex.lastIndex += 1
      continue
    }

    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), highlighted: false })
    }

    segments.push({ text: matchedText, highlighted: true })
    lastIndex = match.index + matchedText.length
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlighted: false })
  }

  return segments
}

/**
 * Safely highlights matching search query substrings inside plain text using semantic `<mark>` elements.
 * Escapes all regular expression metacharacters and avoids `dangerouslySetInnerHTML`.
 */
export const HighlightText = forwardRef<HTMLElement, HighlightTextProps>(function HighlightText(
  {
    text,
    query,
    caseSensitive = false,
    wholeWord = false,
    variant = 'warning',
    as: Component = 'span',
    markClassName,
    className,
    ...props
  },
  ref,
) {
  const segments = useMemo(
    () => buildSegments(text, query, caseSensitive, wholeWord),
    [text, query, caseSensitive, wholeWord],
  )

  return (
    <Component ref={ref as never} className={cn('text-am-foreground', className)} {...props}>
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={`${index}-${segment.text}`}
            className={cn(highlightMarkVariants({ variant }), markClassName)}
          >
            {segment.text}
          </mark>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </Component>
  )
})
