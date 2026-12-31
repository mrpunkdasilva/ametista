import { cva, type VariantProps } from 'class-variance-authority'
import { useMemo } from 'react'
import { CheckIcon, CopyIcon, TerminalSquareIcon } from '../icon'
import { useClipboard } from '../../hooks'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export const codeBlockVariants = cva(
  'm-0 overflow-hidden rounded-am-lg border border-am-border text-am-foreground shadow-am-sm',
  {
    variants: {
      variant: {
        default: 'bg-am-surface',
        muted: 'bg-am-surface-muted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface CodeBlockProps extends VariantProps<typeof codeBlockVariants> {
  /** Source code text rendered in the block and copied to the clipboard. */
  code: string
  /** Programming language or syntax label displayed in the header. */
  language?: string
  /** Optional file path or snippet title displayed in the header. */
  filename?: string
  /** Renders non-selectable line numbers alongside each line. */
  showLineNumbers?: boolean
  /** 1-based line numbers to visually highlight. */
  highlightLines?: readonly number[]
  /** Wraps long lines instead of enabling horizontal scrolling. */
  wrapLines?: boolean
  /** Optional maximum height for the scrollable code region. */
  maxHeight?: number | string
  /** Shows the copy-to-clipboard action button. */
  copyable?: boolean
  /** Copy button label before copying. */
  copyLabel?: string
  /** Copy button label shown after copying. */
  copiedLabel?: string
  /** Duration in milliseconds before the copied state resets. */
  resetDelay?: number
  /** Callback fired after code is copied. */
  onCopy?: (code: string) => void
  /** Accessible label for the outer code block figure. */
  ariaLabel?: string
  className?: string
}

/**
 * Accessible code display block with optional filename header, line numbers,
 * line highlighting, keyboard-scrollable code region, and zero-CLS copy feedback.
 */
export function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  highlightLines,
  wrapLines = false,
  maxHeight,
  copyable = true,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  resetDelay = 2000,
  onCopy,
  ariaLabel,
  variant = 'default',
  className,
}: CodeBlockProps) {
  const { copied, copy } = useClipboard({ resetAfterMs: resetDelay, onCopy })

  const lines = useMemo(() => {
    const normalized = code.replace(/\r\n/g, '\n')
    return normalized.split('\n')
  }, [code])

  const highlightedSet = useMemo(() => new Set(highlightLines ?? []), [highlightLines])
  const useLineRows = showLineNumbers || highlightedSet.size > 0
  const hasHeader = Boolean(filename || language || copyable)

  const resolvedLabel =
    ariaLabel ??
    (filename
      ? `${filename}${language ? ` (${language})` : ''} code block`
      : language
        ? `${language} code block`
        : 'Code block')

  const copyActionLabel = copied
    ? `${copiedLabel} ${filename ?? language ?? 'code'}`
    : `${copyLabel} ${filename ?? language ?? 'code'}`

  return (
    <figure aria-label={resolvedLabel} className={cn(codeBlockVariants({ variant }), className)}>
      {hasHeader ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-am-border bg-am-surface-muted px-3.5 py-2">
          <figcaption className="flex min-w-0 items-center gap-2 text-xs font-medium text-am-muted">
            <TerminalSquareIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
            {filename ? (
              <span className="truncate font-am-mono text-am-foreground">{filename}</span>
            ) : null}
            {language ? (
              <span className="inline-flex shrink-0 items-center rounded-am-sm border border-am-border bg-am-surface px-1.5 py-0.5 font-am-mono text-[11px] font-semibold tracking-wide text-am-muted uppercase">
                {language}
              </span>
            ) : null}
          </figcaption>

          {copyable ? (
            <button
              type="button"
              onClick={() => void copy(code)}
              aria-label={copyActionLabel}
              className={cn(
                'inline-flex min-h-9 min-w-[5.5rem] cursor-pointer items-center justify-center gap-1.5 rounded-am-md border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                copied
                  ? 'border-am-success/40 bg-am-success-surface text-am-success'
                  : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
              )}
            >
              {copied ? (
                <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
              ) : (
                <CopyIcon aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              <span>{copied ? copiedLabel : copyLabel}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        role="region"
        aria-label={resolvedLabel}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
        className={cn(
          'overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-am-focus',
          maxHeight !== undefined && 'overflow-y-auto',
        )}
      >
        <pre className="m-0 py-3.5 font-am-mono text-xs leading-6 text-am-foreground sm:text-sm">
          <code className={cn('block min-w-full', language && `language-${language}`)}>
            {useLineRows ? (
              lines.map((line, index) => {
                const lineNumber = index + 1
                const isHighlighted = highlightedSet.has(lineNumber)
                return (
                  <span
                    key={lineNumber}
                    data-highlighted={isHighlighted || undefined}
                    className={cn(
                      'flex px-4',
                      isHighlighted && 'border-l-2 border-am-primary bg-am-surface-selected pl-3.5',
                    )}
                  >
                    {showLineNumbers ? (
                      <span
                        aria-hidden="true"
                        className="mr-4 w-7 shrink-0 text-right text-am-muted tabular-nums select-none"
                      >
                        {lineNumber}
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'min-w-0 flex-1',
                        wrapLines ? 'break-words whitespace-pre-wrap' : 'whitespace-pre',
                      )}
                    >
                      {line.length > 0 ? line : ' '}
                    </span>
                  </span>
                )
              })
            ) : (
              <span
                className={cn(
                  'block px-4',
                  wrapLines ? 'break-words whitespace-pre-wrap' : 'whitespace-pre',
                )}
              >
                {code}
              </span>
            )}
          </code>
        </pre>
      </div>

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {copied ? `${copiedLabel} to clipboard` : ''}
      </VisuallyHidden>
    </figure>
  )
}
