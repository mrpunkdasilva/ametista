import { useId, useMemo, useState } from 'react'
import { useControllableState } from '../../hooks'
import { cn } from '../../lib/cn'
import { Heading, VisuallyHidden, type HeadingLevel } from '../../primitives'
import { ArrowRightIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, CloseIcon } from '../icon'

export interface OnboardingChecklistItem {
  /** Unique identifier for the checklist step. */
  id: string
  /** Clear, action-oriented step title. */
  title: string
  /** Optional supporting description explaining why or how to complete the step. */
  description?: string
  /** Initial completion state when `completedIds` / `defaultCompletedIds` are not provided. */
  completed?: boolean
  /** Disables toggling this item. */
  disabled?: boolean
  /** Optional short badge text (e.g. estimated time or `Opcional`). */
  badge?: string
  /** Optional label for an inline CTA button or link. */
  actionLabel?: string
  /** Optional URL when the item CTA navigates to another view. */
  href?: string
  /** Callback invoked when the inline action button is clicked. */
  onAction?: (item: OnboardingChecklistItem) => void
}

export interface OnboardingChecklistProps {
  /** Checklist heading text. */
  title?: string
  /** Supporting subtitle displayed below the title. */
  description?: string
  /** Semantic heading level (`h2` by default). */
  headingLevel?: HeadingLevel
  /** Ordered list of onboarding steps. */
  items: readonly OnboardingChecklistItem[]
  /** Controlled list of completed item IDs. */
  completedIds?: readonly string[]
  /** Initial list of completed item IDs for uncontrolled usage. */
  defaultCompletedIds?: readonly string[]
  /** Callback fired with the updated array of completed IDs whenever an item changes. */
  onCompletedIdsChange?: (completedIds: string[]) => void
  /** Callback fired when an individual item is toggled. */
  onToggleItem?: (id: string, completed: boolean) => void
  /** Allows collapsing and expanding the checklist body. */
  collapsible?: boolean
  /** Initial collapsed state when `collapsible` is enabled. */
  defaultCollapsed?: boolean
  /** Optional callback to dismiss the checklist widget. */
  onDismiss?: () => void
  /** Accessible label for the dismiss button. */
  dismissLabel?: string
  /** Accessible label for the progress bar. */
  progressLabel?: string
  /** Message displayed when all steps are completed. */
  completionMessage?: string
  className?: string
}

/**
 * Interactive setup progress checklist with native checkbox semantics,
 * GPU-composited progress bar, collapsible body, and polite status announcements.
 */
export function OnboardingChecklist({
  title = 'Primeiros passos',
  description,
  headingLevel = 2,
  items,
  completedIds: controlledCompletedIds,
  defaultCompletedIds,
  onCompletedIdsChange,
  onToggleItem,
  collapsible = false,
  defaultCollapsed = false,
  onDismiss,
  dismissLabel = 'Dispensar checklist',
  progressLabel = 'Progresso da configuração',
  completionMessage = 'Configuração concluída! Todos os passos foram finalizados.',
  className,
}: OnboardingChecklistProps) {
  const initialCompleted = useMemo(
    () =>
      defaultCompletedIds
        ? [...defaultCompletedIds]
        : items.filter((item) => item.completed).map((item) => item.id),
    [defaultCompletedIds, items],
  )

  const [completedIds, setCompletedIds] = useControllableState<string[]>({
    value: controlledCompletedIds ? [...controlledCompletedIds] : undefined,
    defaultValue: initialCompleted,
    onChange: onCompletedIdsChange,
  })

  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  const baseId = useId()
  const headingId = `${baseId}-heading`
  const listId = `${baseId}-list`

  const completedSet = useMemo(() => new Set(completedIds), [completedIds])
  const totalCount = items.length
  const completedCount = items.filter((item) => completedSet.has(item.id)).length
  const progressRatio = totalCount > 0 ? completedCount / totalCount : 0
  const percentage = Math.round(progressRatio * 100)
  const allCompleted = totalCount > 0 && completedCount === totalCount

  const handleToggle = (item: OnboardingChecklistItem) => {
    if (item.disabled) return
    const nextCompleted = !completedSet.has(item.id)
    const nextIds = nextCompleted
      ? [...completedIds.filter((id) => id !== item.id), item.id]
      : completedIds.filter((id) => id !== item.id)

    setCompletedIds(nextIds)
    onToggleItem?.(item.id, nextCompleted)
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'flex flex-col rounded-am-lg border border-am-border bg-am-surface p-5 shadow-am-sm',
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Heading id={headingId} level={headingLevel} variant="title-3">
              {title}
            </Heading>
            {description ? <p className="mt-1 text-sm text-am-muted">{description}</p> : null}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {collapsible ? (
              <button
                type="button"
                aria-expanded={!collapsed}
                aria-controls={listId}
                aria-label={collapsed ? 'Expandir checklist' : 'Recolher checklist'}
                onClick={() => setCollapsed((prev) => !prev)}
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
              >
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn('size-4 transition-transform', !collapsed && 'rotate-180')}
                />
              </button>
            ) : null}

            {onDismiss ? (
              <button
                type="button"
                aria-label={dismissLabel}
                onClick={onDismiss}
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-am-md text-am-muted transition-colors hover:bg-am-surface-muted hover:text-am-foreground"
              >
                <CloseIcon aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-am-muted tabular-nums">
              {completedCount} de {totalCount} {totalCount === 1 ? 'concluído' : 'concluídos'}
            </span>
            <span className="font-semibold text-am-foreground tabular-nums">{percentage}%</span>
          </div>

          <div
            role="progressbar"
            aria-label={progressLabel}
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-valuenow={completedCount}
            className="h-2 w-full overflow-hidden rounded-am-full bg-am-surface-muted"
          >
            <div
              className={cn(
                'h-full w-full origin-left rounded-am-full transition-transform',
                allCompleted ? 'bg-am-success' : 'bg-am-primary',
              )}
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        </div>
      </div>

      {!collapsed ? (
        <ul id={listId} className="mt-4 m-0 flex list-none flex-col gap-2 p-0">
          {items.map((item) => {
            const isChecked = completedSet.has(item.id)
            const itemCheckboxId = `${baseId}-item-${item.id}`
            const itemDescId = item.description ? `${itemCheckboxId}-desc` : undefined

            return (
              <li
                key={item.id}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 rounded-am-md border px-3.5 py-3 transition-colors',
                  isChecked
                    ? 'border-am-border/70 bg-am-surface-muted/60'
                    : 'border-am-border bg-am-surface hover:border-am-muted/60',
                  item.disabled && 'opacity-60',
                )}
              >
                <label
                  htmlFor={itemCheckboxId}
                  className={cn(
                    'flex min-w-0 flex-1 items-start gap-3',
                    item.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                  )}
                >
                  <input
                    id={itemCheckboxId}
                    type="checkbox"
                    checked={isChecked}
                    disabled={item.disabled}
                    aria-describedby={itemDescId}
                    onChange={() => handleToggle(item)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-am-sm border-2 transition-colors',
                      'border-am-border bg-am-surface text-am-primary-fg',
                      'peer-checked:border-am-primary peer-checked:bg-am-primary peer-checked:[&>svg]:opacity-100',
                      'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-am-focus',
                    )}
                  >
                    <CheckIcon className="size-3.5 opacity-0" />
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'text-sm font-medium',
                          isChecked ? 'text-am-muted line-through' : 'text-am-foreground',
                        )}
                      >
                        {item.title}
                      </span>
                      {item.badge ? (
                        <span className="inline-flex items-center rounded-am-full bg-am-secondary px-2 py-0.5 text-xs font-medium text-am-secondary-fg">
                          {item.badge}
                        </span>
                      ) : null}
                    </span>
                    {item.description ? (
                      <span id={itemDescId} className="text-xs text-am-muted">
                        {item.description}
                      </span>
                    ) : null}
                  </span>
                </label>

                {item.actionLabel && (item.href || item.onAction) ? (
                  item.href ? (
                    <a
                      href={item.href}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={item.disabled}
                      onClick={() => item.onAction?.(item)}
                      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-am-md border border-am-border bg-am-surface px-3 py-1.5 text-xs font-semibold text-am-foreground transition-colors hover:bg-am-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                    </button>
                  )
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : null}

      {allCompleted ? (
        <div className="mt-4 flex items-center gap-2 rounded-am-md border border-am-success/30 bg-am-success-surface px-3.5 py-2.5 text-xs font-medium text-am-success">
          <CheckCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          <span>{completionMessage}</span>
        </div>
      ) : null}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {allCompleted
          ? completionMessage
          : `${completedCount} de ${totalCount} ${totalCount === 1 ? 'concluído' : 'concluídos'}`}
      </VisuallyHidden>
    </section>
  )
}
