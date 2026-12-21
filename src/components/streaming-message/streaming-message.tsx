import { cva, type VariantProps } from 'class-variance-authority'
import { useId, type ReactNode } from 'react'
import {
  AlertCircleIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  ExternalLinkIcon,
  LoaderIcon,
  RefreshCwIcon,
  SparklesIcon,
} from '../icon'
import { Skeleton } from '../skeleton/skeleton'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type StreamingMessageStatus =
  'idle' | 'loading' | 'streaming' | 'complete' | 'error' | 'cancelled'

export type StreamingLatencyTier = 'instant' | 'moderate' | 'background'

export interface StreamingMessageSource {
  id: string
  title: string
  url?: string
  snippet?: string
}

const streamingMessageVariants = cva(
  'rounded-am-lg border p-4 transition-[border-color,background-color] duration-200',
  {
    variants: {
      status: {
        idle: 'border-am-border bg-am-surface text-am-foreground',
        loading: 'border-am-border bg-am-surface text-am-foreground',
        streaming: 'border-am-primary/40 bg-am-surface text-am-foreground',
        complete: 'border-am-border bg-am-surface text-am-foreground',
        error: 'border-am-danger bg-am-danger-surface text-am-foreground',
        cancelled: 'border-am-border bg-am-surface-muted text-am-foreground',
      },
    },
    defaultVariants: {
      status: 'idle',
    },
  },
)

export interface StreamingMessageProps extends VariantProps<typeof streamingMessageVariants> {
  /** Current lifecycle status of the AI response. */
  status: StreamingMessageStatus
  /** Streamed or completed response content. */
  content?: ReactNode
  /** Visible assistant or response heading label. */
  author?: string
  /** Elapsed generation time in milliseconds, used to derive the 3 latency thresholds (<1s, 1-10s, >10s). */
  elapsedMs?: number
  /** Explicit latency tier override: <1s ('instant'), 1-10s ('moderate'), >10s ('background'). */
  latencyTier?: StreamingLatencyTier
  /** Grounded sources cited by the response for fact verification. */
  sources?: readonly StreamingMessageSource[]
  /** Error message shown when status is 'error'. */
  errorMessage?: string
  /** Callback to cancel an in-flight response. */
  onCancel?: () => void
  /** Callback to retry after error, cancellation, or completion. */
  onRetry?: () => void
  /** Optional trailing actions (e.g., CopyButton or AiFeedback). */
  actions?: ReactNode
  /** Minimum height reserved during loading/streaming to prevent Cumulative Layout Shift (CLS). */
  minHeight?: number | string
  /** Enables content-visibility: auto for offscreen message lists. */
  optimizeOffscreen?: boolean
  /** Accessible label for the cancel button. */
  cancelLabel?: string
  /** Accessible label for the retry button. */
  retryLabel?: string
  /** Semantic heading level for the assistant/author title. */
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function resolveLatencyTier(
  elapsedMs?: number,
  explicitTier?: StreamingLatencyTier,
): StreamingLatencyTier {
  if (explicitTier) return explicitTier
  if (elapsedMs === undefined) return 'instant'
  if (elapsedMs < 1000) return 'instant'
  if (elapsedMs <= 10000) return 'moderate'
  return 'background'
}

const statusAnnouncementMap: Record<StreamingMessageStatus, string> = {
  idle: '',
  loading: 'Preparando resposta.',
  streaming: 'Gerando resposta.',
  complete: 'Resposta concluída.',
  error: 'Erro ao gerar resposta.',
  cancelled: 'Geração cancelada.',
}

function StatusBadge({
  status,
  tier,
}: {
  status: StreamingMessageStatus
  tier: StreamingLatencyTier
}) {
  if (status === 'loading' || status === 'streaming') {
    const label =
      tier === 'background'
        ? 'Processando em segundo plano'
        : status === 'streaming'
          ? 'Gerando resposta...'
          : 'Analisando...'

    return (
      <span className="inline-flex items-center gap-1.5 rounded-am-full bg-am-secondary px-2.5 py-0.5 text-xs font-medium text-am-secondary-fg">
        {tier === 'background' ? (
          <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
        ) : (
          <LoaderIcon aria-hidden="true" className="size-3.5 shrink-0 motion-safe:animate-spin" />
        )}
        <span>{label}</span>
      </span>
    )
  }

  if (status === 'complete') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-am-full bg-am-success-surface px-2.5 py-0.5 text-xs font-medium text-am-success">
        <CheckCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>Concluído</span>
      </span>
    )
  }

  if (status === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-am-full bg-am-surface-muted px-2.5 py-0.5 text-xs font-medium text-am-muted">
        <CloseIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>Cancelado</span>
      </span>
    )
  }

  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-am-full bg-am-danger-surface px-2.5 py-0.5 text-xs font-medium text-am-danger">
        <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>Falha na geração</span>
      </span>
    )
  }

  return null
}

/**
 * Modeless, zero-CLS AI streaming response container with 3-tier latency feedback,
 * grounded source citations, and non-interruptive screen reader announcements.
 */
export function StreamingMessage({
  status,
  content,
  author = 'Assistente',
  elapsedMs,
  latencyTier,
  sources,
  errorMessage = 'Não foi possível concluir a resposta. Tente novamente.',
  onCancel,
  onRetry,
  actions,
  minHeight = '4.5rem',
  optimizeOffscreen = true,
  cancelLabel = 'Cancelar',
  retryLabel = 'Tentar novamente',
  headingLevel = 'h3',
  className,
}: StreamingMessageProps) {
  const headingId = useId()
  const Heading = headingLevel
  const isActive = status === 'loading' || status === 'streaming'
  const isError = status === 'error'
  const tier = resolveLatencyTier(elapsedMs, latencyTier)
  const hasContent = content !== undefined && content !== null && content !== ''

  const announcement =
    isActive && tier === 'background'
      ? 'Processando em segundo plano. Você pode continuar navegando ou cancelar.'
      : statusAnnouncementMap[status]

  return (
    <article
      aria-labelledby={headingId}
      style={
        optimizeOffscreen
          ? { contentVisibility: 'auto', containIntrinsicSize: 'auto 140px' }
          : undefined
      }
      className={cn(streamingMessageVariants({ status }), className)}
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-am-full bg-am-secondary text-am-secondary-fg">
            <SparklesIcon aria-hidden="true" className="size-4" />
          </span>
          <Heading id={headingId} className="m-0 text-sm font-semibold text-am-foreground">
            {author}
          </Heading>
          <StatusBadge status={status} tier={tier} />
        </div>

        <div className="flex items-center gap-2">
          {isActive && onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted"
            >
              <CloseIcon aria-hidden="true" className="size-3.5" />
              <span>{cancelLabel}</span>
            </button>
          ) : null}

          {!isActive && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted"
            >
              <RefreshCwIcon aria-hidden="true" className="size-3.5" />
              <span>{retryLabel}</span>
            </button>
          ) : null}
        </div>
      </header>

      <div
        aria-busy={isActive || undefined}
        style={isActive ? { minHeight } : undefined}
        className="text-sm leading-relaxed text-am-foreground"
      >
        {isError ? (
          <div role="alert" className="flex items-start gap-2 text-am-danger">
            <AlertCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="m-0">{errorMessage}</p>
          </div>
        ) : hasContent ? (
          <div className="whitespace-pre-wrap">
            {content}
            {status === 'streaming' ? (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-4 w-1.5 motion-safe:animate-pulse rounded-am-sm bg-am-primary align-text-bottom"
              />
            ) : null}
          </div>
        ) : isActive ? (
          <div className="flex flex-col gap-2.5 pt-1">
            {tier === 'instant' ? (
              <p className="m-0 text-xs text-am-muted">Iniciando resposta...</p>
            ) : (
              <Skeleton variant="text" lines={3} height={14} />
            )}
            {tier === 'background' ? (
              <p className="m-0 text-xs text-am-muted">
                Isso está levando mais tempo que o normal. Você pode continuar usando a página ou
                cancelar quando quiser.
              </p>
            ) : null}
          </div>
        ) : status === 'cancelled' ? (
          <p className="m-0 text-xs text-am-muted">Resposta interrompida pelo usuário.</p>
        ) : null}
      </div>

      {sources && sources.length > 0 ? (
        <section aria-label="Fontes consultadas" className="mt-4 border-t border-am-border pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-am-muted">
            <BookOpenIcon aria-hidden="true" className="size-3.5" />
            <span>Fontes consultadas ({sources.length})</span>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {sources.map((source) => (
              <li key={source.id}>
                {source.url ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-am-full border border-am-border bg-am-surface-muted px-3 py-1 text-xs font-medium text-am-foreground transition-colors hover:border-am-primary hover:text-am-primary"
                  >
                    <span>{source.title}</span> <VisuallyHidden>(abre em nova aba)</VisuallyHidden>
                    <ExternalLinkIcon aria-hidden="true" className="size-3 shrink-0" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-8 items-center rounded-am-full border border-am-border bg-am-surface-muted px-3 py-1 text-xs font-medium text-am-foreground">
                    {source.title}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {actions ? (
        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-am-border pt-3">
          {actions}
        </footer>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {!isError ? announcement : ''}
      </VisuallyHidden>
    </article>
  )
}
