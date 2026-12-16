import { ExternalLink, Globe } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Article, Heading, Inline, Text, Span, Stack } from '../../primitives'

export interface CitationBadgeProps {
  /** Source index number or label displayed inside the chip. */
  index: number | string
  /** Source title or short label. */
  label: string
  /** Optional URL; when provided renders an accessible anchor instead of a button. */
  href?: string
  /** Optional click handler when rendered as an interactive button. */
  onClick?: () => void
  /** Whether this citation is currently highlighted or selected. */
  active?: boolean
  /** Additional classes. */
  className?: string
}

/**
 * Clickable and hoverable inline citation chip displaying a source index and label.
 */
export function CitationBadge({
  index,
  label,
  href,
  onClick,
  active = false,
  className,
}: CitationBadgeProps) {
  const sharedClasses = cn(
    'inline-flex items-center gap-1.5 rounded-am-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus',
    active
      ? 'border-am-primary bg-am-secondary text-am-secondary-fg'
      : 'border-am-border bg-am-surface-muted text-am-foreground hover:border-am-primary hover:bg-am-secondary hover:text-am-secondary-fg',
    className,
  )

  const content = (
    <>
      <Span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-am-full bg-am-primary text-[10px] font-bold text-am-primary-fg"
      >
        {index}
      </Span>
      <Span className="truncate text-xs font-medium text-inherit">
        {label}
      </Span>
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Fonte ${index}: ${label}`}
        className={sharedClasses}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={`Fonte ${index}: ${label}`}
      className={sharedClasses}
    >
      {content}
    </button>
  )
}

export interface SourceCardProps {
  /** Document or webpage title. */
  title: string
  /** Source domain or publisher name. */
  domain?: string
  /** Short excerpt or snippet from the referenced source. */
  excerpt?: string
  /** Optional external URL. */
  href?: string
  /** Optional citation index displayed alongside the source. */
  index?: number | string
  /** Additional container classes. */
  className?: string
}

/**
 * Compact card displaying a referenced AI source with optional domain, excerpt, and link.
 */
export function SourceCard({
  title,
  domain,
  excerpt,
  href,
  index,
  className,
}: SourceCardProps) {
  return (
    <Article
      background="surface"
      radius="md"
      border
      className={cn(
        'flex flex-col gap-2 p-3.5 shadow-am-sm transition-colors hover:border-am-primary',
        className,
      )}
    >
      <Stack direction="row" align="start" justify="between" space={2}>
        <Inline space={2} wrap={false} className="min-w-0">
          {index !== undefined ? (
            <Span
              aria-hidden="true"
              className="inline-flex size-5 shrink-0 items-center justify-center rounded-am-full bg-am-primary text-xs font-bold text-am-primary-fg"
            >
              {index}
            </Span>
          ) : null}
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-am-foreground underline-offset-4 hover:text-am-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-am-focus"
            >
              <Span className="truncate text-sm font-semibold text-inherit">
                {title}
              </Span>
              <ExternalLink className="size-3.5 shrink-0 text-am-muted" aria-hidden="true" />
            </a>
          ) : (
            <Heading level={3} truncate className="text-sm font-semibold text-am-foreground">
              {title}
            </Heading>
          )}
        </Inline>
      </Stack>

      {domain ? (
        <Inline space={1.5} wrap={false} className="text-xs text-am-muted">
          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
          <Span className="truncate text-xs text-am-muted">
            {domain}
          </Span>
        </Inline>
      ) : null}

      {excerpt ? (
        <Text color="muted" className="line-clamp-3 text-xs leading-relaxed">
          {excerpt}
        </Text>
      ) : null}
    </Article>
  )
}
