import { useId } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import {
  AlertCircleIcon,
  BrainCircuitIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ClockIcon,
  LoaderIcon,
} from '../icon'

export type AiReasoningStepStatus = 'pending' | 'active' | 'complete' | 'error'
export type AiReasoningTraceStatus = 'thinking' | 'complete' | 'error'

export interface AiReasoningStep {
  id: string
  title: string
  description?: string
  status?: AiReasoningStepStatus
  durationLabel?: string
}

export interface AiReasoningTraceProps {
  /** Ordered list of human-readable reasoning steps. */
  steps: readonly AiReasoningStep[]
  /** Summary label shown on the collapsible disclosure button. */
  title?: string
  /** Overall execution status of the reasoning trace. */
  status?: AiReasoningTraceStatus
  /** Optional human-friendly elapsed time (e.g. "2.4 s"). */
  durationLabel?: string
  /** Controlled open state of the disclosure panel. */
  open?: boolean
  /** Initial uncontrolled open state of the disclosure panel. */
  defaultOpen?: boolean
  /** Callback fired when the disclosure state changes. */
  onOpenChange?: (open: boolean) => void
  /** Accessible landmark label for the reasoning section. */
  label?: string
  className?: string
}

const traceStatusLabel: Record<AiReasoningTraceStatus, string> = {
  thinking: 'In progress',
  complete: 'Completed',
  error: 'Stopped with error',
}

const stepStatusMeta: Record<AiReasoningStepStatus, { label: string; badgeClass: string }> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-am-surface-muted text-am-muted',
  },
  active: {
    label: 'In progress',
    badgeClass: 'bg-am-secondary text-am-secondary-fg',
  },
  complete: {
    label: 'Completed',
    badgeClass: 'bg-am-success-surface text-am-success',
  },
  error: {
    label: 'Failed',
    badgeClass: 'bg-am-danger-surface text-am-danger',
  },
}

function TraceHeaderIcon({ status }: { status: AiReasoningTraceStatus }) {
  switch (status) {
    case 'thinking':
      return (
        <LoaderIcon
          aria-hidden="true"
          className="size-4 shrink-0 motion-safe:animate-spin text-am-primary"
        />
      )
    case 'error':
      return <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0 text-am-danger" />
    default:
      return <BrainCircuitIcon aria-hidden="true" className="size-4 shrink-0 text-am-primary" />
  }
}

function StepStatusIcon({ status }: { status: AiReasoningStepStatus }) {
  switch (status) {
    case 'active':
      return (
        <LoaderIcon
          aria-hidden="true"
          className="size-4 shrink-0 motion-safe:animate-spin text-am-primary"
        />
      )
    case 'complete':
      return <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0 text-am-success" />
    case 'error':
      return <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0 text-am-danger" />
    default:
      return <ClockIcon aria-hidden="true" className="size-4 shrink-0 text-am-muted" />
  }
}

/**
 * Collapsible step-by-step AI reasoning disclosure using progressive disclosure
 * so users can audit how an answer was prepared without cluttering the main response.
 */
export function AiReasoningTrace({
  steps,
  title = 'How this answer was prepared',
  status = 'complete',
  durationLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  label = 'AI reasoning trace',
  className,
}: AiReasoningTraceProps) {
  const panelId = useId()
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const stepSummary = `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`

  return (
    <section
      aria-label={label}
      className={cn(
        'w-full rounded-am-lg border border-am-border bg-am-surface text-am-foreground',
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-[var(--am-control-height)] w-full cursor-pointer items-center justify-between gap-3 rounded-am-lg px-3.5 py-2.5 text-left transition-colors hover:bg-am-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-am-focus"
      >
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <TraceHeaderIcon status={status} />
          <span className="text-sm font-semibold text-am-foreground">{title}</span>
          <span className="rounded-am-full bg-am-surface-muted px-2 py-0.5 text-xs font-medium text-am-muted">
            {stepSummary}
          </span>
          {durationLabel ? (
            <span className="text-xs text-am-muted tabular-nums">· {durationLabel}</span>
          ) : null}
          <span className="sr-only">({traceStatusLabel[status]})</span>
        </span>

        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 text-am-muted transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      <div id={panelId} hidden={!isOpen} className="border-t border-am-border px-3.5 py-3">
        {steps.length > 0 ? (
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {steps.map((step, index) => {
              const resolvedStatus: AiReasoningStepStatus = step.status ?? 'complete'
              const meta = stepStatusMeta[resolvedStatus]

              return (
                <li
                  key={step.id}
                  className="flex items-start gap-2.5 rounded-am-md bg-am-surface-muted/60 px-3 py-2.5"
                >
                  <span className="mt-0.5 shrink-0">
                    <StepStatusIcon status={resolvedStatus} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-am-foreground">
                        <span className="mr-1.5 text-am-muted tabular-nums">{index + 1}.</span>
                        {step.title}
                      </span>
                      <div className="flex items-center gap-2">
                        {step.durationLabel ? (
                          <span className="text-xs text-am-muted tabular-nums">
                            {step.durationLabel}
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            'rounded-am-full px-2 py-0.5 text-[11px] font-medium',
                            meta.badgeClass,
                          )}
                        >
                          {meta.label}
                        </span>
                      </div>
                    </div>
                    {step.description ? (
                      <p className="m-0 text-xs leading-relaxed text-am-muted">
                        {step.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="m-0 text-xs text-am-muted">No steps recorded yet.</p>
        )}
      </div>
    </section>
  )
}
