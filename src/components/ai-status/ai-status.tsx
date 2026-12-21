import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  LoaderIcon,
  SearchIcon,
  SparklesIcon,
} from '../icon'
import { cn } from '../../lib/cn'

export type AiStatusState = 'idle' | 'thinking' | 'searching' | 'streaming' | 'done' | 'error'

export interface AiStatusProps {
  /** Current AI execution state. */
  state: AiStatusState
  /** Human-readable status label. Defaults to a clear state-specific message. */
  label?: string
  /** Optional supporting detail, such as grounded source count. */
  detail?: string
  /** Optional callback to cancel an active or long-running AI operation. */
  onCancel?: () => void
  /** Accessible label for the cancel button. */
  cancelLabel?: string
  className?: string
}

const defaultLabels: Record<AiStatusState, string> = {
  idle: 'Pronto',
  thinking: 'Pensando...',
  searching: 'Buscando fontes...',
  streaming: 'Gerando resposta...',
  done: 'Concluído',
  error: 'Não foi possível concluir',
}

const toneClasses: Record<AiStatusState, string> = {
  idle: 'border-am-border bg-am-surface-muted text-am-muted',
  thinking: 'border-am-border bg-am-surface-muted text-am-foreground',
  searching: 'border-am-border bg-am-secondary text-am-secondary-fg',
  streaming: 'border-am-border bg-am-secondary text-am-secondary-fg',
  done: 'border-am-success bg-am-success-surface text-am-success',
  error: 'border-am-danger bg-am-danger-surface text-am-danger',
}

function StatusIcon({ state }: { state: AiStatusState }) {
  switch (state) {
    case 'thinking':
      return <LoaderIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
    case 'searching':
      return <SearchIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-pulse" />
    case 'streaming':
      return (
        <SparklesIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-pulse" />
      )
    case 'done':
      return <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0" />
    case 'error':
      return <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
    default:
      return <SparklesIcon aria-hidden="true" className="size-4 shrink-0" />
  }
}

/**
 * Non-modal AI status indicator (RVMF) for transparent latency and grounded feedback.
 */
export function AiStatus({
  state,
  label,
  detail,
  onCancel,
  cancelLabel = 'Cancelar',
  className,
}: AiStatusProps) {
  const isError = state === 'error'
  const isActive = state === 'thinking' || state === 'searching' || state === 'streaming'
  const resolvedLabel = label ?? defaultLabels[state]

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={cn(
        'flex min-h-[var(--am-control-height)] items-center justify-between gap-3 rounded-am-md border px-3 py-2 text-sm',
        toneClasses[state],
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <StatusIcon state={state} />
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-medium">{resolvedLabel}</span>
          {detail ? <span className="text-xs opacity-85">{detail}</span> : null}
        </span>
      </span>
      {isActive && onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-am-sm px-2.5 py-1 text-xs font-semibold hover:bg-am-surface/60"
        >
          <CloseIcon aria-hidden="true" className="size-3.5" />
          {cancelLabel}
        </button>
      ) : null}
    </div>
  )
}
