import { cva, type VariantProps } from 'class-variance-authority'
import { useId, useState } from 'react'
import {
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  DocumentIcon,
  ExternalLinkIcon,
  GlobeIcon,
  InfoIcon,
  ShieldCheckIcon,
  TerminalSquareIcon,
} from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type AiCitationSourceType = 'document' | 'web' | 'knowledge-base' | 'code'
export type AiCitationRelevance = 'verified' | 'high' | 'supporting'

export const aiCitationCardVariants = cva(
  'flex flex-col rounded-am-lg border bg-am-surface text-am-foreground transition-[border-color,box-shadow,background-color]',
  {
    variants: {
      variant: {
        default: 'gap-3 p-4 shadow-am-sm',
        compact: 'gap-2 p-3',
      },
      active: {
        true: 'border-am-primary ring-1 ring-am-primary/25',
        false: 'border-am-border hover:border-am-primary/60',
      },
    },
    defaultVariants: {
      variant: 'default',
      active: false,
    },
  },
)

const relevanceClasses: Record<AiCitationRelevance, string> = {
  verified: 'border-am-success/30 bg-am-success-surface text-am-success',
  high: 'border-am-primary/30 bg-am-secondary text-am-secondary-fg',
  supporting: 'border-am-border bg-am-surface-muted text-am-muted',
}

const defaultRelevanceLabels: Record<AiCitationRelevance, string> = {
  verified: 'Verified source',
  high: 'High relevance',
  supporting: 'Supporting reference',
}

export interface AiCitationCardProps extends VariantProps<typeof aiCitationCardVariants> {
  /** Citation index matching inline marker (e.g., 1, 2). */
  index?: number | string
  /** Document, page, or artifact title. */
  title: string
  /** Human-readable publisher, domain, or repository name. */
  sourceName: string
  /** Type of grounded source used to display a matching icon. */
  sourceType?: AiCitationSourceType
  /** Optional URL to open the original source. */
  url?: string
  /** Whether `url` opens in a new browser tab. Defaults to true when `url` is an HTTP(S) URL. */
  external?: boolean
  /** Grounded excerpt or quote from the source. */
  excerpt?: string
  /** Allows collapsing/expanding longer excerpts without losing scroll context. */
  expandable?: boolean
  /** Initial expanded state when `expandable` is true. */
  defaultExpanded?: boolean
  /** Human-readable publication or last-updated date. */
  publishedAt?: string
  /** Machine-readable ISO date for `<time dateTime>`. */
  dateTime?: string
  /** Human-friendly grounding/relevance level (never raw vector scores). */
  relevance?: AiCitationRelevance
  /** Custom label overriding the default relevance text. */
  relevanceLabel?: string
  /** Semantic heading level for the card title. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Optional callback to open the source in an audit panel or split view. */
  onInspect?: () => void
  /** Label for the inspect action button. */
  inspectLabel?: string
  /** Enables a button to copy the grounded excerpt. */
  copyable?: boolean
  /** Callback fired after copying the excerpt. */
  onCopyQuote?: (excerpt: string) => void
  className?: string
}

function SourceTypeIcon({ type }: { type: AiCitationSourceType }) {
  switch (type) {
    case 'web':
      return <GlobeIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'knowledge-base':
      return <BookOpenIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'code':
      return <TerminalSquareIcon aria-hidden="true" className="size-3.5 shrink-0" />
    default:
      return <DocumentIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

function RelevanceBadge({ relevance, label }: { relevance: AiCitationRelevance; label: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-am-full border px-2 py-0.5 text-[11px] font-medium',
        relevanceClasses[relevance],
      )}
    >
      {relevance === 'verified' ? (
        <ShieldCheckIcon aria-hidden="true" className="size-3 shrink-0" />
      ) : (
        <InfoIcon aria-hidden="true" className="size-3 shrink-0" />
      )}
      <span>{label}</span>
    </span>
  )
}

/**
 * Grounded AI source citation preview card supporting inline audit,
 * source verification badges, quote copying, and WCAG 2.2 accessible link scoping.
 */
export function AiCitationCard({
  index,
  title,
  sourceName,
  sourceType = 'document',
  url,
  external,
  excerpt,
  expandable = false,
  defaultExpanded = false,
  publishedAt,
  dateTime,
  relevance,
  relevanceLabel,
  headingLevel = 'h3',
  variant = 'default',
  active = false,
  onInspect,
  inspectLabel = 'Inspect source',
  copyable = false,
  onCopyQuote,
  className,
}: AiCitationCardProps) {
  const titleId = useId()
  const excerptId = useId()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [copied, setCopied] = useState(false)

  const Heading = headingLevel
  const isExternal = external ?? Boolean(url && /^https?:\/\//i.test(url))
  const resolvedRelevanceLabel = relevance
    ? (relevanceLabel ?? defaultRelevanceLabels[relevance])
    : null

  const handleCopy = async () => {
    if (!excerpt) return
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(excerpt)
      }
      setCopied(true)
      onCopyQuote?.(excerpt)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      onCopyQuote?.(excerpt)
    }
  }

  return (
    <article
      aria-labelledby={titleId}
      className={cn(aiCitationCardVariants({ variant, active }), className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          {index !== undefined ? (
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-xs font-bold text-am-secondary-fg"
            >
              {index}
            </span>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Heading
              id={titleId}
              className="m-0 text-sm leading-snug font-semibold text-am-foreground"
            >
              {index !== undefined ? <VisuallyHidden>Citation {index}: </VisuallyHidden> : null}
              {url ? (
                <a
                  href={url}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noreferrer noopener' : undefined}
                  className="inline-flex items-center gap-1.5 rounded-am-sm text-am-foreground underline-offset-4 hover:text-am-primary hover:underline"
                >
                  <span>{title}</span>
                  {isExternal ? (
                    <>
                      <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
                      <ExternalLinkIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-am-muted"
                      />
                    </>
                  ) : null}
                </a>
              ) : (
                title
              )}
            </Heading>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-am-muted">
              <span className="inline-flex items-center gap-1">
                <SourceTypeIcon type={sourceType} />
                <span>{sourceName}</span>
              </span>
              {publishedAt ? (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={dateTime}>{publishedAt}</time>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {relevance && resolvedRelevanceLabel ? (
          <RelevanceBadge relevance={relevance} label={resolvedRelevanceLabel} />
        ) : null}
      </header>

      {excerpt ? (
        <blockquote
          id={excerptId}
          cite={url}
          className={cn(
            'm-0 border-l-2 border-am-border pl-3 text-xs leading-relaxed text-am-muted',
            expandable && !expanded && 'line-clamp-3',
          )}
        >
          {excerpt}
        </blockquote>
      ) : null}

      {(excerpt && expandable) || onInspect || (copyable && excerpt) ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {excerpt && expandable ? (
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={excerptId}
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex min-h-9 cursor-pointer items-center rounded-am-md px-2.5 text-xs font-semibold text-am-primary transition-colors hover:bg-am-secondary"
              >
                {expanded ? 'Show less' : 'Show full excerpt'}
              </button>
            ) : null}

            {copyable && excerpt ? (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-2.5 text-xs font-medium text-am-foreground transition-colors hover:bg-am-surface-muted"
              >
                {copied ? (
                  <CheckIcon aria-hidden="true" className="size-3.5 text-am-success" />
                ) : (
                  <CopyIcon aria-hidden="true" className="size-3.5 text-am-muted" />
                )}
                <span>{copied ? 'Copied' : 'Copy quote'}</span>
              </button>
            ) : null}
          </div>

          {onInspect ? (
            <button
              type="button"
              onClick={onInspect}
              className="inline-flex min-h-9 cursor-pointer items-center rounded-am-md border border-am-border bg-am-surface-muted px-3 text-xs font-semibold text-am-foreground transition-colors hover:border-am-primary hover:bg-am-secondary hover:text-am-secondary-fg"
            >
              {inspectLabel}
            </button>
          ) : null}
        </footer>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {copied ? 'Citation excerpt copied to clipboard.' : ''}
      </VisuallyHidden>
    </article>
  )
}
