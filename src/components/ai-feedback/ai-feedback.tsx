import { cva, type VariantProps } from 'class-variance-authority'
import { useEffect, useId, useRef, useState } from 'react'
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  ShieldCheckIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '../icon'
import { cn } from '../../lib/cn'
import { VisuallyHidden } from '../../primitives'

export type AiFeedbackRating = 'up' | 'down'
export type AiConfidenceLevel = 'high' | 'medium' | 'low'

export interface AiFeedbackReason {
  id: string
  label: string
}

export interface AiFeedbackSubmission {
  rating: AiFeedbackRating
  reasons: string[]
  comment: string
}

const confidenceVariants = cva(
  'inline-flex items-center gap-1.5 rounded-am-full border px-2.5 py-1 text-xs font-medium',
  {
    variants: {
      level: {
        high: 'border-am-success/30 bg-am-success-surface text-am-success',
        medium: 'border-am-warning/30 bg-am-warning-surface text-am-warning',
        low: 'border-am-danger/30 bg-am-danger-surface text-am-danger',
      },
    },
    defaultVariants: {
      level: 'high',
    },
  },
)

const defaultConfidenceLabels: Record<AiConfidenceLevel, string> = {
  high: 'Alta confiança',
  medium: 'Confiança moderada · Revise os detalhes',
  low: 'Baixa confiança · Verifique antes de usar',
}

const defaultReasons: readonly AiFeedbackReason[] = [
  { id: 'inaccurate', label: 'Informação imprecisa' },
  { id: 'outdated', label: 'Fonte desatualizada' },
  { id: 'incomplete', label: 'Resposta incompleta' },
  { id: 'off-context', label: 'Fora do contexto' },
]

export interface AiFeedbackProps extends VariantProps<typeof confidenceVariants> {
  /** Human-friendly confidence/verification level (never raw model internals). */
  confidence?: AiConfidenceLevel
  /** Custom human-readable confidence label. */
  confidenceLabel?: string
  /** Optional number of grounded sources backing the response. */
  sourceCount?: number
  /** Controlled rating value. */
  value?: AiFeedbackRating | null
  /** Initial uncontrolled rating value. */
  defaultValue?: AiFeedbackRating | null
  /** Structured feedback reasons shown when detailing negative (or expanded) feedback. */
  reasons?: readonly AiFeedbackReason[]
  /** Whether selecting 'up' also opens the structured detail form. */
  expandOnPositive?: boolean
  /** Callback fired when the user clicks thumbs up/down. */
  onRate?: (rating: AiFeedbackRating | null) => void
  /** Callback fired when the user submits structured feedback. */
  onSubmit?: (submission: AiFeedbackSubmission) => void
  /** Accessible group label. */
  label?: string
  className?: string
}

function ConfidenceIcon({ level }: { level: AiConfidenceLevel }) {
  switch (level) {
    case 'high':
      return <ShieldCheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'medium':
      return <InfoIcon aria-hidden="true" className="size-3.5 shrink-0" />
    case 'low':
      return <AlertTriangleIcon aria-hidden="true" className="size-3.5 shrink-0" />
  }
}

/**
 * Transparent AI trust indicator and progressive structured feedback bar.
 * Translates verification state into human intent without exposing model internals.
 */
export function AiFeedback({
  confidence,
  confidenceLabel,
  sourceCount,
  value,
  defaultValue = null,
  reasons = defaultReasons,
  expandOnPositive = false,
  onRate,
  onSubmit,
  label = 'Avaliação e transparência da resposta',
  className,
}: AiFeedbackProps) {
  const [internalRating, setInternalRating] = useState<AiFeedbackRating | null>(defaultValue)
  const [selectedReasons, setSelectedReasons] = useState<string[]>([])
  const [comment, setComment] = useState('')
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const commentId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const downBtnRef = useRef<HTMLButtonElement>(null)
  const upBtnRef = useRef<HTMLButtonElement>(null)
  const undoBtnRef = useRef<HTMLButtonElement>(null)

  const rating = value !== undefined ? value : internalRating

  useEffect(() => {
    if (!isDetailOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && formRef.current?.contains(document.activeElement)) {
        setIsDetailOpen(false)
        if (rating === 'down') {
          downBtnRef.current?.focus()
        } else {
          upBtnRef.current?.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isDetailOpen, rating])

  const updateRating = (next: AiFeedbackRating) => {
    const toggled = rating === next ? null : next
    if (value === undefined) {
      setInternalRating(toggled)
    }
    setSubmitted(false)
    onRate?.(toggled)

    if (toggled === 'down' || (toggled === 'up' && expandOnPositive)) {
      setIsDetailOpen(true)
    } else {
      setIsDetailOpen(false)
    }
  }

  const toggleReason = (id: string) => {
    setSelectedReasons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!rating) return
    onSubmit?.({
      rating,
      reasons: selectedReasons,
      comment: comment.trim(),
    })
    setSubmitted(true)
    setIsDetailOpen(false)
    queueMicrotask(() => {
      undoBtnRef.current?.focus()
    })
  }

  const handleReset = () => {
    const previousRating = rating
    if (value === undefined) {
      setInternalRating(null)
    }
    setSelectedReasons([])
    setComment('')
    setSubmitted(false)
    setIsDetailOpen(false)
    onRate?.(null)
    queueMicrotask(() => {
      if (previousRating === 'down') {
        downBtnRef.current?.focus()
      } else {
        upBtnRef.current?.focus()
      }
    })
  }

  const resolvedConfidenceText = confidence
    ? (confidenceLabel ?? defaultConfidenceLabels[confidence])
    : null

  return (
    <section aria-label={label} className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {confidence && resolvedConfidenceText ? (
          <div className={confidenceVariants({ level: confidence })}>
            <ConfidenceIcon level={confidence} />
            <span>{resolvedConfidenceText}</span>
            {sourceCount !== undefined && sourceCount > 0 ? (
              <span className="opacity-85">
                · {sourceCount} {sourceCount === 1 ? 'fonte' : 'fontes'}
              </span>
            ) : null}
          </div>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-1.5" role="group" aria-label="Avaliar resposta">
          <button
            ref={upBtnRef}
            type="button"
            aria-pressed={rating === 'up'}
            aria-label="Resposta útil"
            onClick={() => updateRating('up')}
            className={cn(
              'inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
              rating === 'up'
                ? 'border-am-success bg-am-success-surface text-am-success'
                : 'border-am-border bg-am-surface text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
            )}
          >
            <ThumbsUpIcon aria-hidden="true" className="size-4" />
            <span>Útil</span>
          </button>

          <button
            ref={downBtnRef}
            type="button"
            aria-pressed={rating === 'down'}
            aria-label="Resposta não útil"
            onClick={() => updateRating('down')}
            className={cn(
              'inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-am-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
              rating === 'down'
                ? 'border-am-danger bg-am-danger-surface text-am-danger'
                : 'border-am-border bg-am-surface text-am-muted hover:bg-am-surface-muted hover:text-am-foreground',
            )}
          >
            <ThumbsDownIcon aria-hidden="true" className="size-4" />
            <span>Não útil</span>
          </button>
        </div>
      </div>

      {isDetailOpen ? (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-am-md border border-am-border bg-am-surface-muted p-3"
        >
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-xs font-semibold text-am-foreground">
              O que pode melhorar nesta resposta?
            </legend>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {reasons.map((reason) => {
                const selected = selectedReasons.includes(reason.id)
                return (
                  <li key={reason.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleReason(reason.id)}
                      className={cn(
                        'inline-flex min-h-8 cursor-pointer items-center rounded-am-full border px-3 py-1 text-xs font-medium transition-colors',
                        selected
                          ? 'border-am-primary bg-am-secondary text-am-secondary-fg'
                          : 'border-am-border bg-am-surface text-am-foreground hover:bg-am-surface-muted',
                      )}
                    >
                      {reason.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={commentId} className="text-xs font-medium text-am-foreground">
              Comentário adicional (opcional)
            </label>
            <textarea
              id={commentId}
              rows={2}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Descreva brevemente o que faltou ou estava incorreto..."
              className="w-full rounded-am-md border border-am-border bg-am-surface px-3 py-2 text-sm text-am-foreground placeholder:text-am-muted focus:outline-none focus:ring-2 focus:ring-am-focus"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-9 cursor-pointer items-center rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-xs font-semibold text-am-foreground hover:bg-am-surface-muted"
            >
              Limpar
            </button>
            <button
              type="submit"
              className="inline-flex min-h-9 cursor-pointer items-center rounded-am-md bg-am-primary px-3.5 py-1.5 text-xs font-semibold text-am-primary-fg hover:bg-am-primary-hover"
            >
              Enviar avaliação
            </button>
          </div>
        </form>
      ) : null}

      {submitted ? (
        <div className="flex items-center justify-between gap-2 rounded-am-md border border-am-success/30 bg-am-success-surface px-3 py-2 text-xs text-am-success">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>Obrigado pelo retorno. Avaliação registrada.</span>
          </span>
          <button
            ref={undoBtnRef}
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md px-2 font-semibold underline underline-offset-2"
          >
            Desfazer
          </button>
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {submitted ? 'Obrigado pelo retorno. Avaliação registrada.' : ''}
      </VisuallyHidden>
    </section>
  )
}
